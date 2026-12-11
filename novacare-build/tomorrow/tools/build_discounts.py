"""Build discounts/*.json: native AUTOMATIC discounts that reproduce the Kaching Bundles gifts (and, optional,
the visor price tiers + free shipping), plus discounts/verify-draft-orders.json (draftOrderCalculate checks).

Input: src/apps/offers/rebuild_config.json (normalized Kaching capture; untrusted DATA, parsed only).
Run: python3 -I build_discounts.py
"""
import sys, json
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib

OUT = lib.OUT + '/discounts'
STARTS = '2026-12-11T00:00:00Z'
DEVICE = '<<GID:product:%s>>' % lib.MAIN_NOVA_HANDLE
GIFT_COMBINES = {'productDiscounts': True, 'orderDiscounts': False, 'shippingDiscounts': True}
COMBINES_NOTE = ('combinesWith: Kaching\'s own discount combinations are not public. productDiscounts=true so every '
                 'gift discount (each on its own gift line) and the visor tiers can apply together; '
                 'shippingDiscounts=true so free shipping still applies; orderDiscounts=false (a discount code then '
                 'competes with the gifts) - copy the combinesWith of the source store\'s Kaching automatic app '
                 'discount (PLAN step S2, Discounts query) if it differs.')
BXGY_MUTATION = 'discountAutomaticBxgyCreate'


def bxgy(title, buys_products, buy_qty, get_product, get_qty, uses_limit):
    return {'automaticBxgyDiscount': {
        'title': title,
        'startsAt': STARTS,
        'combinesWith': dict(GIFT_COMBINES),
        'usesPerOrderLimit': str(uses_limit),
        'customerBuys': {'items': {'products': {'productsToAdd': buys_products}},
                         'value': {'quantity': str(buy_qty)}},
        'customerGets': {'items': {'products': {'productsToAdd': [get_product]}},
                         'value': {'discountOnQuantity': {'quantity': str(get_qty), 'effect': {'percentage': 1.0}}}},
    }}


def main():
    cfg = lib.load_json(lib.SRC + '/apps/offers/rebuild_config.json')
    offers = {o['handle']: o for o in cfg['offers']}
    dev = offers[lib.MAIN_LIVE_HANDLE]
    tiers = [(b['title'], b['subtitle'], b['quantity'], b['display_us']['price'],
              [(g['product']['handle'], g['cart_quantity'], g['text']) for g in b['gifts']]) for b in dev['bars']]
    common_meta = {'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE, 'combines': COMBINES_NOTE,
                   'live_offer': [{'bar': t[0], 'subtitle': t[1], 'device_qty': t[2], 'price': t[3],
                                   'gifts': [{'product': h, 'cart_qty': q, 'text': x} for h, q, x in t[4]]}
                                  for t in tiers],
                   'theme_dependency': 'Native discounts never ADD items: the Nova product form (<nc-bundle-offer>) '
                                       'must add the gift lines to the cart together with the devices, exactly like '
                                       'Kaching does (same quantities as live, nested under the device line with '
                                       'parent_id if used), and keep them in sync when the device quantity changes.'}
    files = {}
    files['gift-adult-child-mask.json'] = {
        '_meta': dict(common_meta, gift='adult-mask-child-mask (Adult Mask + Child Mask, $24.99)',
                      live_rule='1 mask per device in every bar: Buy 1 -> 1, Buy 2 -> 2, Buy 4 -> 4 (100% off).',
                      native_rule='Buy 1 device -> 1 mask free, repeated per device, at most 4 times per order '
                                  '(usesPerOrderLimit "4" = the largest bar).',
                      differences=['A 3rd device (no Buy 3 bar on live) also unlocks a 3rd free mask.',
                                   'Masks bought separately (not as gift) become free too, up to the number of devices '
                                   '(the discount cannot read Kaching-style line properties).']),
        'mutation': BXGY_MUTATION,
        'variables': bxgy('FREE Adult + Child Mask', [DEVICE], 1, '<<GID:product:adult-mask-child-mask>>', 1, 4),
    }
    files['gift-universal-guide-tube.json'] = {
        '_meta': dict(common_meta, gift='universal-guide-tube (Universal Guide Tube, $16.99 - sold as a 2-pack: the '
                                        'offer text says "FREE 2" for cart quantity 1, "FREE 4" for 2, "FREE 8" for 4)',
                      live_rule='1 unit per device in every bar: Buy 1 -> 1, Buy 2 -> 2, Buy 4 -> 4 (100% off).',
                      native_rule='Buy 1 device -> 1 guide tube unit free, repeated, at most 4 per order.',
                      differences=['Same as the mask: Buy 3 gets 3; separately bought tubes become free up to the '
                                   'number of devices.']),
        'mutation': BXGY_MUTATION,
        'variables': bxgy('FREE Universal Guide Tube', [DEVICE], 1, '<<GID:product:universal-guide-tube>>', 1, 4),
    }
    files['gift-emergency-access-pouch.json'] = {
        '_meta': dict(common_meta, gift='novacare-emergency-access-pouch (NovaCare Emergency Access Pouch, $15.00)',
                      live_rule='Buy 1 -> no pouch; Buy 2 -> 2 pouches; Buy 4 -> 4 pouches (100% off). Its value is '
                                'included in the crossed-out bar price ($169.98 / $339.96).',
                      native_rule='Buy 2 devices -> 2 pouches free, at most 2 times per order (2 devices -> 2, 3 -> 2, '
                                  '4+ -> 4).',
                      differences=['The "add a pouch" checkbox upsell stays full price on live; natively an extra '
                                   'pouch is only free while the order has unused pouch uses (e.g. Buy 2 + upsell = '
                                   '3 pouches -> 2 free + 1 paid: same as live).']),
        'mutation': BXGY_MUTATION,
        'variables': bxgy('FREE NovaCare Emergency Access Pouch', [DEVICE], 2,
                          '<<GID:product:novacare-emergency-access-pouch>>', 2, 2),
    }
    files['gift-lifetime-warranty.json'] = {
        '_meta': dict(common_meta, gift='free-2-years-warranty (title "Lifetime Warranty", $45.99, no shipping)',
                      live_rule='Progressive gift unlocked from bar 1 in all three Kaching offers (anti-choking '
                                'device, visor, fire guard): exactly 1 warranty per offer added to the cart, 100% off.',
                      native_rule='Buy 1 unit of device / visor / fire guard -> 1 warranty free, at most 3 per order '
                                  '(one per offer product).',
                      differences=['The theme must add ONE warranty line per offer product (not per unit); the '
                                   'discount would also cover up to 3 warranties if a shopper adds more by hand '
                                   '(service product, no shipping cost).',
                                   'usesPerOrderLimit "1" is the strict alternative if the merchant prefers it, but '
                                   'then a second offer product in the same order shows a "FREE" warranty that is '
                                   'charged $45.99.']),
        'mutation': BXGY_MUTATION,
        'variables': bxgy('FREE Lifetime Warranty',
                          [DEVICE, '<<GID:product:novacare-2-in-1-day-night-anti-glare-visor>>',
                           '<<GID:product:novacare-fire-guard>>'], 1, '<<GID:product:free-2-years-warranty>>', 1, 3),
    }
    files['optional-free-shipping.json'] = {
        '_meta': {
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'status': 'OPTIONAL approximation - decide after reading the source shipping rates + Kaching discount.',
            'live_rule': ['Anti-choking device: "Free shipping" progressive gift unlocks at Buy 2+ (crossed-out $3.99), '
                          'only for shipping rates <= $9 (excludeRatesAboveThreshold 9).',
                          'Visor: free shipping from 2 visors.',
                          'Fire guard (CA-market deal only): free shipping from Buy 1.'],
            'native_rule': 'Automatic free shipping when the order subtotal (after the gift discounts) is >= $100, '
                           'for every destination, only on rates up to $9 (express rates stay paid).',
            'differences': ['Native free shipping cannot be tied to product quantities; a subtotal threshold is the '
                            'closest: device Buy 2 ($139.98) and Buy 4 ($279.96) qualify, Buy 1 ($69.99) does not = '
                            'same as live. Visor x2 ($59.99), visor x3 ($74.99) and fire guard Buy 1 ($37.99) do NOT '
                            'qualify (they do on live).',
                            'Exact behaviour needs a Shopify Function (custom app) or keeping Kaching.',
                            'If the SOURCE store already has a free-shipping rate/discount (Delivery / Discounts '
                            'queries in S2), copy that instead of this file.'],
        },
        'mutation': 'discountAutomaticFreeShippingCreate',
        'variables': {'freeShippingAutomaticDiscount': {
            'title': 'Free shipping',
            'startsAt': STARTS,
            'combinesWith': {'productDiscounts': True, 'orderDiscounts': False, 'shippingDiscounts': False},
            'minimumRequirement': {'subtotal': {'greaterThanOrEqualToSubtotal': '100.00'}},
            'destination': {'all': True},
            'maximumShippingPrice': '9.00',
        }},
    }
    visor = offers['novacare-2-in-1-day-night-anti-glare-visor']
    unit = visor['main_variant_used']['unit_price_cents'] / 100.0
    for b in visor['bars']:
        q = b['quantity']
        total = float(b['pricing_rule']['value'])
        off = round(unit * q - total, 2)
        files['optional-visor-tier-%d.json' % q] = {
            '_meta': {
                'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
                'status': 'OPTIONAL - price tier, not a gift. Needed only if the Nova visor offer keeps adding the '
                          '"1 Visor" variant x quantity like Kaching does.',
                'live_bar': {'title': b['title'], 'subtitle': b['subtitle'], 'badge': (b.get('badge') or {}).get('text'),
                             'quantity': q, 'total_usd': total, 'full_price': b['display_us']['full_price']},
                'native_rule': '%s off once per order on the visor when the cart has >= %d visors -> %d x $%.2f - '
                               '$%.2f = $%.2f' % (('$%.2f' % off), q, q, unit, off, total),
                'differences': [
                    'Three tier discounts on one product: they must NOT stack. combinesWith.productDiscounts is false '
                    'here so Shopify picks the best tier; check with draftOrderCalculate that the warranty gift still '
                    'applies next to a tier (if it does not, set productDiscounts true on all three tiers AND on the '
                    'warranty discount and re-check that tiers do not stack).',
                    'Minimum quantity counts only the visor (the discount\'s own products).',
                    'Alternative without discounts: price the visor variants as the tiers (1 Visor 36.99, 2 Visors '
                    '59.99, 3 Visors 74.99) and let the theme add the matching variant - changes live product data, '
                    'needs the merchant\'s OK.'],
            },
            'mutation': 'discountAutomaticBasicCreate',
            'variables': {'automaticBasicDiscount': {
                'title': b['title'] if b['title'] else '%d Visors' % q,
                'startsAt': STARTS,
                'combinesWith': {'productDiscounts': False, 'orderDiscounts': False, 'shippingDiscounts': True},
                'minimumRequirement': {'quantity': {'greaterThanOrEqualToQuantity': str(q)}},
                'customerGets': {
                    'items': {'products': {'productsToAdd': ['<<GID:product:novacare-2-in-1-day-night-anti-glare-visor>>']}},
                    'value': {'discountAmount': {'amount': '%.2f' % off, 'appliesOnEachItem': False}},
                },
            }},
        }
    for name, obj in files.items():
        lib.write_json(OUT + '/' + name, obj)
    # ---- verification orders (draftOrderCalculate; nothing is created) ----
    first = '<<GID:variant:%s:first>>' % lib.MAIN_NOVA_HANDLE
    V = lambda h: '<<GID:variant:%s:default>>' % h
    visor1 = '<<GID:variant:novacare-2-in-1-day-night-anti-glare-visor:1 Visor>>'
    gifts_dev = lambda n: [
        {'variantId': V('adult-mask-child-mask'), 'quantity': n},
        {'variantId': V('universal-guide-tube'), 'quantity': n},
        {'variantId': V('free-2-years-warranty'), 'quantity': 1}] + (
        [{'variantId': V('novacare-emergency-access-pouch'), 'quantity': n}] if n >= 2 else [])
    cases = [
        ('Buy 1', [{'variantId': first, 'quantity': 1}] + gifts_dev(1), '69.99', 'gifts 0.00; shipping not free'),
        ('Buy 2', [{'variantId': first, 'quantity': 2}] + gifts_dev(2), '139.98', 'gifts 0.00; free shipping (<= $9 rates)'),
        ('Buy 4', [{'variantId': first, 'quantity': 4}] + gifts_dev(4), '279.96', 'gifts 0.00; free shipping'),
        ('Buy 2 + both checkbox upsells', [{'variantId': first, 'quantity': 2}] + gifts_dev(2) + [
            {'variantId': V('express-shipping-protection'), 'quantity': 1},
            {'variantId': V('novacare-emergency-access-pouch'), 'quantity': 1}], '159.97',
         'live cart total 159.97: upsell pouch and Express Shipping Protection at full price'),
        ('Visor 1', [{'variantId': visor1, 'quantity': 1}, {'variantId': V('free-2-years-warranty'), 'quantity': 1}],
         '36.99', 'only with the optional visor tiers; warranty 0.00'),
        ('Visor 2', [{'variantId': visor1, 'quantity': 2}, {'variantId': V('free-2-years-warranty'), 'quantity': 1}],
         '59.99', 'only with the optional visor tiers'),
        ('Visor 3', [{'variantId': visor1, 'quantity': 3}, {'variantId': V('free-2-years-warranty'), 'quantity': 1}],
         '74.99', 'only with the optional visor tiers'),
        ('Fire guard Buy 1', [{'variantId': V('novacare-fire-guard'), 'quantity': 1},
                              {'variantId': V('free-2-years-warranty'), 'quantity': 1}], '37.99', 'warranty 0.00'),
    ]
    lib.write_json(OUT + '/verify-draft-orders.json', {
        '_meta': {
            'what': 'Read-only checks after the discounts exist: draftOrderCalculate computes a draft order WITHOUT '
                    'saving it. Compare subtotal (after discounts) with expected_subtotal_usd and look at each line\'s '
                    'discount. Prices are the live USD base prices.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'mutation_text': 'mutation Calc($input: DraftOrderInput!) { draftOrderCalculate(input: $input) { '
                             'calculatedDraftOrder { subtotalPriceSet { shopMoney { amount } } totalDiscountsSet { '
                             'shopMoney { amount } } appliedDiscount { title } lineItems { title quantity '
                             'originalTotalSet { shopMoney { amount } } discountedTotalSet { shopMoney { amount } } } '
                             'availableShippingRates { title price { amount } } } userErrors { field message } } }',
            'notes': ['acceptAutomaticDiscounts:true asks Shopify to apply automatic discounts to the draft '
                      '(unverified field name; if rejected, test with a real cart on the storefront instead).',
                      'Add shippingAddress (a US address) to see availableShippingRates and the free-shipping effect.'],
        },
        'cases': [{'name': n, 'variables': {'input': {'lineItems': li, 'acceptAutomaticDiscounts': True}},
                   'expected_subtotal_usd': exp, 'expect': note} for n, li, exp, note in cases],
    })
    for name, obj in files.items():
        v = obj['variables']
        d = list(v.values())[0]
        print(name, obj['mutation'], d['title'], d.get('usesPerOrderLimit'),
              json.dumps(d.get('customerBuys', d.get('minimumRequirement')))[:150],
              json.dumps(d.get('customerGets', {}).get('value', d.get('maximumShippingPrice')))[:120])


if __name__ == '__main__':
    main()
