"""Build discounts/*.json: the native AUTOMATIC discounts that make Nova's checkout charge exactly what the theme's
bundle offer shows, plus discounts/verify-draft-orders.json (draftOrderCalculate checks; nothing is saved).

Design: src/apps/offers/spec.md section 10 (D1-D7). Inputs (untrusted DATA, parsed only):
- the theme's offer settings: block "offer" of build/specs/product-main/main_instance.json (device),
  main_instance_fire-guard.json and main_instance_visor.json (tiers, price rules, gift rows, rewards, add-ons);
- US prices: src/apps/offers/rebuild_config.json prices_us_cents and each bar's display_us (US market capture,
  build/specs/product-main/data/). The CA numbers in rebuild_config.json are never used.
The builder stops with an error when the theme settings and the US capture disagree.
Run: python3 -I build_discounts.py
"""
import sys, json, os
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib

OUT = lib.OUT + '/discounts'
SPEC = lib.SCRATCH + '/build/specs/product-main'
STARTS = '2026-12-11T00:00:00Z'
DEVICE, FG, VISOR = lib.MAIN_NOVA_HANDLE, 'novacare-fire-guard', 'novacare-2-in-1-day-night-anti-glare-visor'
MASK, TUBE, POUCH = 'adult-mask-child-mask', 'universal-guide-tube', 'novacare-emergency-access-pouch'
WARRANTY, EXPRESS = 'free-2-years-warranty', 'express-shipping-protection'
INSTANCE = {DEVICE: 'main_instance.json', FG: 'main_instance_fire-guard.json', VISOR: 'main_instance_visor.json'}
TEMPLATE = {DEVICE: 'product.json (device)', FG: 'product.fire-guard.json', VISOR: 'product.visor.json'}
LIVE = {DEVICE: lib.MAIN_LIVE_HANDLE}  # key of the device in the capture files
CASE = {DEVICE: 'Device', FG: 'Fire guard', VISOR: 'Visor'}  # case names in verify-draft-orders.json
# Files written by earlier versions of this builder and replaced by the ones below.
STALE = ['optional-visor-tier-1.json', 'optional-visor-tier-2.json', 'optional-visor-tier-3.json',
         'optional-free-shipping.json']
COMBINES = {'productDiscounts': True, 'orderDiscounts': False, 'shippingDiscounts': True}
COMBINES_NOTE = ('combinesWith (spec section 10): every discount combines with other product discounts (several gift '
                 'and tier discounts share one cart: the warranty gift D4 must apply next to a fire guard or visor tier) '
                 'and with shipping discounts (free shipping). orderDiscounts=false: none planned; with it a discount '
                 'code competes with these discounts (merchant\'s choice). Kaching\'s own combination settings are not '
                 'public; compare with the source store\'s Kaching app discount (PLAN S2 DiscountsFull).')
EDITOR = ('Theme editor: Online Store > Themes > Nova theme > Customize > Products > %s > section "Product '
          'information" > block "Bundle offer"')


def gid(h):
    return '<<GID:product:%s>>' % h


def cents(text):
    t = str(text).replace('$', '').replace(',', '').strip()
    whole, _, frac = t.partition('.')
    return int(whole) * 100 + int((frac + '00')[:2])


def usd(c):
    return '%d.%02d' % (c // 100, c % 100)


def offer(h):
    return lib.load_json(SPEC + '/' + INSTANCE[h])['blocks']['offer']['settings']


def tiers(s):
    out = []
    for n in (1, 2, 3):
        if not s.get('tier_%d_enable' % n):
            continue
        gifts = []
        for g in (1, 2, 3):
            h = (s.get('tier_%d_gift_%d_handle' % (n, g)) or '').strip()
            if h:
                gifts.append({'setting': 'tier_%d_gift_%d' % (n, g), 'handle': h,
                              'quantity': int(s.get('tier_%d_gift_%d_quantity' % (n, g)) or 1),
                              'label': s.get('tier_%d_gift_%d_label' % (n, g)) or '',
                              'in_compare': bool(s.get('tier_%d_gift_%d_in_compare' % (n, g)))})
        out.append({'n': n, 'quantity': int(s['tier_%d_quantity' % n]), 'title': s['tier_%d_title' % n],
                    'rule': s.get('tier_%d_price_rule' % n) or 'none', 'value': s.get('tier_%d_price_value' % n) or '',
                    'gifts': gifts})
    return out


def rewards(s):
    out = []
    for n in (1, 2, 3):
        if s.get('reward_%d_title' % n):
            out.append({'setting': 'reward_%d' % n, 'title': s['reward_%d_title' % n],
                        'handle': (s.get('reward_%d_handle' % n) or '').strip(),
                        'unlock_tier': int(s.get('reward_%d_unlock' % n) or 1),
                        'value': s.get('reward_%d_value' % n) or ''})
    return out


def addons(s):
    return [{'setting': 'addon_%d' % n, 'handle': s['addon_%d_handle' % n].strip(),
             'title': s.get('addon_%d_title' % n) or ''}
            for n in (1, 2, 3) if (s.get('addon_%d_handle' % n) or '').strip()]


def page_total(t, unit):
    """Tier total as the theme computes it (snippets/bundle-offer.liquid): none = qty x unit; fixed = typed total,
    capped to 0..qty x unit."""
    full = t['quantity'] * unit
    if t['rule'] == 'none':
        return full
    if t['rule'] == 'fixed':
        return max(0, min(full, cents(t['value'])))
    raise SystemExit('%s tier %d: price rule "%s" has no discount mapping here; extend build_discounts.py'
                     % (t['title'], t['n'], t['rule']))


def bxgy(title, buys, buy_qty, get_handle, get_qty, uses_limit=None):
    d = {'title': title, 'startsAt': STARTS, 'combinesWith': dict(COMBINES),
         'customerBuys': {'items': {'products': {'productsToAdd': buys}}, 'value': {'quantity': str(buy_qty)}},
         'customerGets': {'items': {'products': {'productsToAdd': [gid(get_handle)]}},
                          'value': {'discountOnQuantity': {'quantity': str(get_qty), 'effect': {'percentage': 1.0}}}}}
    if uses_limit is not None:
        d['usesPerOrderLimit'] = str(uses_limit)
    return {'automaticBxgyDiscount': d}


def amount_off(title, h, min_qty, off):
    return {'automaticBasicDiscount': {
        'title': title, 'startsAt': STARTS, 'combinesWith': dict(COMBINES),
        'minimumRequirement': {'quantity': {'greaterThanOrEqualToQuantity': str(min_qty)}},
        'customerGets': {'items': {'products': {'productsToAdd': [gid(h)]}},
                         'value': {'discountAmount': {'amount': usd(off), 'appliesOnEachItem': False}}}}}


def main():
    cfg = lib.load_json(lib.SRC + '/apps/offers/rebuild_config.json')
    P = {h: cfg['prices_us_cents'][LIVE.get(h, h)]
         for h in (DEVICE, FG, VISOR, MASK, TUBE, POUCH, WARRANTY, EXPRESS)}
    captured = {o['handle']: o for o in cfg['offers']}
    S = {h: offer(h) for h in INSTANCE}
    T = {h: tiers(S[h]) for h in INSTANCE}
    R = {h: rewards(S[h]) for h in INSTANCE}
    A = {h: addons(S[h]) for h in INSTANCE}

    # ---- the theme must show the US capture's totals (else the discounts below would charge something else) ----
    shown = {}
    for h in INSTANCE:
        bars = {b['quantity']: b for b in captured[LIVE.get(h, h)]['bars']}
        for t in T[h]:
            total = page_total(t, P[h])
            cap = bars.get(t['quantity'])
            if cap is None or cents(cap['display_us']['price']) != total:
                raise SystemExit('%s tier %d (%s): theme total %s differs from the US capture %s' % (
                    TEMPLATE[h], t['n'], t['title'], usd(total), cap and cap['display_us']['price']))
            shown[(h, t['n'])] = total

    # ---- D1-D3: device gift rows -----------------------------------------------------------------------------
    rows = {MASK: [], TUBE: [], POUCH: []}
    for t in T[DEVICE]:
        if t['rule'] != 'none':
            raise SystemExit('device tier %d is no longer "none": the gifts-only design (D1-D3) needs a review' % t['n'])
        got = {g['handle']: g for g in t['gifts']}
        for h in rows:
            g = got.get(h)
            want = t['quantity'] if (h != POUCH or t['quantity'] >= 2) else 0
            if (g['quantity'] if g else 0) != want:
                raise SystemExit('device tier %d: gift %s x%s, but D1-D3 give x%d' % (
                    t['n'], h, g and g['quantity'], want))
            if g:
                rows[h].append('%s "%s" (%s x%d)' % (g['setting'], g['label'], h, g['quantity']))
    dev_ed = EDITOR % 'Default product'
    totals_dev = ', '.join('%s $%s' % (t['title'], usd(shown[(DEVICE, t['n'])])) for t in T[DEVICE])

    # ---- D4: the warranty reward in all three offers -----------------------------------------------------------
    w_rows = []
    for h in INSTANCE:
        w = [r for r in R[h] if r['handle'] == WARRANTY]
        if len(w) != 1 or w[0]['unlock_tier'] != 1:
            raise SystemExit('%s: expected one "%s" reward unlocked at tier 1' % (TEMPLATE[h], WARRANTY))
        w_rows.append('%s %s "%s" (unlock tier 1, value %s)' % (TEMPLATE[h], w[0]['setting'], w[0]['title'],
                                                                 w[0]['value']))

    files = {}
    common = {'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE, 'combines': COMBINES_NOTE,
              'prices': 'US (USD) unit prices from src/apps/offers/rebuild_config.json prices_us_cents (US capture '
                        'build/specs/product-main/data/); the CA numbers in that file are not used.'}
    files['gift-adult-child-mask.json'] = {
        '_meta': dict(common, id='D1', what='Free gift: 1 Adult Mask + Child Mask per device ($%s each).' % usd(P[MASK]),
                      pairs_with=[dev_ed] + rows[MASK],
                      rule='Buy 1 device -> 1 mask 100% off, repeated per device, no per-order limit (spec 10.1: '
                           'unlimited), so 1 / 2 / 4 devices give 1 / 2 / 4 free masks as the gift rows say.',
                      expected_carts='Device %s (gift lines $0.00).' % totals_dev,
                      differences=['A mask bought on its own is also free, up to the number of devices in the cart '
                                   '(native discounts cannot read the theme\'s _nc_gift line property).',
                                   'The "buys" side is the whole device product. To count only the first variant '
                                   '(the one the offer adds), use customerBuys.items.products.productVariantsToAdd '
                                   '["<<GID:variant:novacare-anti-choking-device:first>>"] instead.']),
        'mutation': 'discountAutomaticBxgyCreate',
        'variables': bxgy('FREE Adult + Child Mask', [gid(DEVICE)], 1, MASK, 1),
    }
    files['gift-universal-guide-tube.json'] = {
        '_meta': dict(common, id='D2', what='Free gift: 1 Universal Guide Tube per device ($%s each; the gift texts '
                                            'say "FREE 2 / 4 / 8" because a unit is a 2-pack).' % usd(P[TUBE]),
                      pairs_with=[dev_ed] + rows[TUBE],
                      rule='Buy 1 device -> 1 guide tube 100% off, repeated per device, no per-order limit.',
                      expected_carts='Device %s (gift lines $0.00).' % totals_dev,
                      differences=['As D1: tubes bought on their own are free up to the number of devices.']),
        'mutation': 'discountAutomaticBxgyCreate',
        'variables': bxgy('FREE Universal Guide Tube', [gid(DEVICE)], 1, TUBE, 1),
    }
    files['gift-emergency-access-pouch.json'] = {
        '_meta': dict(common, id='D3', what='Free gift: 2 NovaCare Emergency Access Pouches per 2 devices ($%s each).'
                                            % usd(P[POUCH]),
                      pairs_with=[dev_ed] + rows[POUCH] + ['add-on %s (%s, full price, not a gift)' % (
                          a['setting'], a['handle']) for a in A[DEVICE] if a['handle'] == POUCH],
                      rule='Buy 2 devices -> 2 pouches 100% off, repeated per 2 devices, no per-order limit: Buy 1 '
                           'none, Buy 2 two, Buy 4 four. The pouch value is part of the struck-through tier price '
                           '(in_compare).',
                      expected_carts='Device %s; Buy 2 + both add-ons $%s (the add-on pouch and Express Shipping '
                                     'Protection stay paid).' % (totals_dev, usd(shown[(DEVICE, 2)] + P[POUCH] + P[EXPRESS])),
                      differences=['The add-on pouch is charged as long as it is the 3rd pouch with Buy 2 (2 free + 1 '
                                   'paid), as on live. With Buy 1 an add-on pouch stays full price.']),
        'mutation': 'discountAutomaticBxgyCreate',
        'variables': bxgy('FREE NovaCare Pouch', [gid(DEVICE)], 2, POUCH, 2),
    }
    files['gift-lifetime-warranty.json'] = {
        '_meta': dict(common, id='D4', what='Free gift: 1 Lifetime Warranty (free-2-years-warranty, $%s, no shipping) '
                                            'per order with a device, fire guard or visor.' % usd(P[WARRANTY]),
                      pairs_with=w_rows + ['The theme adds a reward product at most once per cart.'],
                      rule='Buy 1 of device / fire guard / visor -> 1 warranty 100% off, once per order '
                           '(usesPerOrderLimit 1, spec 10.1).',
                      expected_carts='Every offer cart has exactly one warranty line at $0.00; see '
                                     'verify-draft-orders.json.',
                      differences=['A second warranty added by hand is charged $%s.' % usd(P[WARRANTY])]),
        'mutation': 'discountAutomaticBxgyCreate',
        'variables': bxgy('FREE Lifetime Warranty', [gid(DEVICE), gid(FG), gid(VISOR)], 1, WARRANTY, 1, 1),
    }

    # ---- D5 / D6: fixed tier totals -> amount off once per order -----------------------------------------------
    tier_files = []
    for h, did, prefix in ((FG, 'D5', 'tier-fire-guard'), (VISOR, 'D6', 'tier-visor')):
        ed = EDITOR % TEMPLATE[h].split(' ')[0].replace('product.', '').replace('.json', '')
        paid = [(t, t['quantity'] * P[h] - shown[(h, t['n'])]) for t in T[h]]
        disc = [(t, off) for t, off in paid if off > 0]
        free_tiers = ['tier %d "%s" $%s = %d x $%s: no discount' % (t['n'], t['title'], usd(shown[(h, t['n'])]),
                                                                    t['quantity'], usd(P[h])) for t, off in paid if off == 0]
        prev_off = 0
        for i, (t, off) in enumerate(disc):
            letter = 'ab'[i]
            name = '%s-%s.json' % (prefix, t['title'].lower().replace(' ', '-'))
            increment = off - prev_off
            prev_off = off
            files[name] = {
                '_meta': dict(common, id=did + letter,
                              what='Tier price: %d x %s at $%s instead of %d x $%s.' % (
                                  t['quantity'], h, usd(shown[(h, t['n'])]), t['quantity'], usd(P[h])),
                              pairs_with=[ed, 'tier_%d "%s": quantity %d, price rule "%s" %s' % (
                                  t['n'], t['title'], t['quantity'], t['rule'], t['value'])] + free_tiers,
                              rule='$%s off the %s line(s), once per order (appliesOnEachItem false), when the cart '
                                   'has at least %d of them: %d x $%s - $%s = $%s.' % (
                                       usd(off), h, t['quantity'], t['quantity'], usd(P[h]), usd(off),
                                       usd(shown[(h, t['n'])])),
                              title_note='Title = the tier title, as live shows the bar title on the discounted line.',
                              expected_carts='%s + free warranty = $%s.' % (t['title'], usd(shown[(h, t['n'])])),
                              stacking_test=(
                                  'Run first (spec 10.2): with all %s tiers active, a cart of %d x %s must total $%s. '
                                  'If it is lower, the tiers stack on the same line: change this amount to the '
                                  'increment $%s and re-run verify-draft-orders.json. Also check that the minimum '
                                  'quantity counts only %s items, not the free warranty (the "%s %s" case of '
                                  'verify-draft-orders.json must stay at $%s).' % (
                                      did, disc[-1][0]['quantity'], h, usd(shown[(h, disc[-1][0]['n'])]),
                                      usd(increment), h, CASE[h], T[h][0]['title'], usd(shown[(h, T[h][0]['n'])])))
                              if i else (
                                  'This is the lowest tier: its amount stays $%s even if the tiers stack. Check that '
                                  'the minimum quantity counts only %s items, not the free warranty (the "%s %s" '
                                  'case of verify-draft-orders.json must stay at $%s).' % (
                                      usd(off), h, CASE[h], T[h][0]['title'], usd(shown[(h, T[h][0]['n'])]))),
                              if_tiers_stack={'amount': usd(increment)}),
                'mutation': 'discountAutomaticBasicCreate',
                'variables': amount_off(t['title'], h, t['quantity'], off),
            }
            tier_files.append(name)

    # ---- D7: free shipping, owner decision (option A written as a payload) -------------------------------------
    gm = lib.load_json(lib.SRC + '/apps/offers/gifts_map.json')
    ship = {g['offer_product']: g for g in gm['shipping_gifts'] if g['title'] == 'Free shipping'}
    max_rate = ship[lib.MAIN_LIVE_HANDLE]['excludeRatesAboveThresholdAmount']
    fs_rows, free_at, locked_at = [], [], []
    for h in INSTANCE:
        unlock = [r['unlock_tier'] for r in R[h] if r['title'].lower() == 'free shipping']
        for r in R[h]:
            if r['title'].lower() == 'free shipping':
                t = [x for x in T[h] if x['n'] == r['unlock_tier']][0]
                fs_rows.append('%s %s "Free shipping": unlocked from tier %d "%s" ($%s)' % (
                    TEMPLATE[h], r['setting'], t['n'], t['title'], usd(shown[(h, t['n'])])))
        for t in T[h]:
            (free_at if unlock and t['n'] >= min(unlock) else locked_at).append(shown[(h, t['n'])])
    threshold = 3700  # spec 10.3 option A
    lowest_free = min(free_at)
    below = max(x for x in locked_at if x < lowest_free)
    above = sorted(x for x in locked_at if x >= threshold)
    if not below < threshold <= lowest_free:
        raise SystemExit('free shipping option A: $37.00 no longer lies between the locked total $%s and the lowest '
                         'unlocked total $%s; review spec 10.3' % (usd(below), usd(lowest_free)))
    files['free-shipping-option-a.json'] = {
        '_meta': {
            'id': 'D7 option A', 'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'status': 'OWNER DECISION (spec 10.3). Create this file only if the merchant picks option A, and only if the '
                      'source store has no free-shipping rate or discount of its own (PLAN S2 ShipDiscounts / '
                      'ShipProfiles: copy that instead). Option B = exact: a delivery-discount Function app or '
                      'per-product shipping profiles (see discounts.md).',
            'pairs_with': fs_rows + ['Cart drawer setting "cart_free_shipping_threshold" (config/settings_data.json, '
                                     '0 today = no bar): set it to the same minimum, 37, if option A is chosen.'],
            'rule': 'Free shipping on rates up to $%d.00 (the device deal\'s Kaching limit, gifts_map.json '
                    'excludeRatesAboveThresholdAmount %d), every country, when the subtotal is at least $%s. That '
                    'minimum (spec 10.3) lies between the highest offer total below it whose free-shipping tile is '
                    'locked ($%s) and the lowest offer total whose tile is unlocked ($%s), US prices.' % (
                        max_rate, max_rate, usd(threshold), usd(below), usd(lowest_free)),
            'differences': ['Offer totals at or above $%s whose free-shipping tile is still locked also ship free: %s '
                            '(device Buy 1: the theme shows "Free shipping" locked until Buy 2).'
                            % (usd(threshold), ', '.join('$' + usd(x) for x in above)),
                            'Fire guard Buy 1 unlocks free shipping in the theme (reward unlocked from tier 1) as in '
                            'the CA deal; whether the US deal unlocks it at Buy 1 is UNVERIFIED (the US capture shows '
                            'Buy 2 selected with "Free shipping FREE").',
                            'Live limits only the device deal to rates up to $%d; the visor deal and the CA fire guard '
                            'deal free every rate (gifts_map.json; the US fire guard deal\'s limit was not captured). '
                            'Here every product is limited to $%d.' % (max_rate, max_rate),
                            'Verify that the minimum is checked against the DISCOUNTED subtotal: a visor 1 cart '
                            '($%s + the free $%s warranty) must not ship free.' % (
                                usd(shown[(VISOR, 1)]), usd(P[WARRANTY])),
                            'Any non-offer order of $37.00 or more also ships free.'],
        },
        'mutation': 'discountAutomaticFreeShippingCreate',
        'variables': {'freeShippingAutomaticDiscount': {
            'title': 'Free shipping', 'startsAt': STARTS,
            'combinesWith': {'productDiscounts': True, 'orderDiscounts': False, 'shippingDiscounts': False},
            'minimumRequirement': {'subtotal': {'greaterThanOrEqualToSubtotal': usd(threshold)}},
            'destination': {'all': True},
            'maximumShippingPrice': '%d.00' % max_rate,
        }},
    }

    os.makedirs(OUT, exist_ok=True)
    for name in STALE:
        if os.path.exists(OUT + '/' + name):
            os.remove(OUT + '/' + name)
            print('removed stale', name)
    for name, obj in files.items():
        lib.write_json(OUT + '/' + name, obj)

    # ---- verification orders (draftOrderCalculate; nothing is created) -----------------------------------------
    first = '<<GID:variant:%s:first>>' % DEVICE
    var = lambda h: '<<GID:variant:%s:default>>' % h
    visor1 = '<<GID:variant:%s:1 Visor>>' % VISOR
    main_var = {DEVICE: first, FG: var(FG), VISOR: visor1}

    # The line properties the theme's offer sets (novacare-theme/assets/bundle-offer.js), sent as draft-order line
    # attributes so that gift, add-on and bundle lines of the same product stay apart, as in the storefront cart.
    def attrs(kind, title=None):
        if kind == 'bundle':
            return [{'key': '_nc_bundle', 'value': title}]
        if kind == 'gift':
            return [{'key': '_nc_gift', 'value': '1'}, {'key': '_nc_bundle', 'value': title}]
        return [{'key': '_nc_addon', 'value': '1'}]

    def offer_lines(h, t, with_warranty=True):
        lines = [(main_var[h], h, t['quantity'], False, attrs('bundle', t['title']))]
        lines += [(var(g['handle']), g['handle'], g['quantity'], True, attrs('gift', t['title'])) for g in t['gifts']]
        if with_warranty:
            lines.append((var(WARRANTY), WARRANTY, 1, True, attrs('gift', t['title'])))
        return lines

    cases = []

    def case(name, pairs, lines, expected, note):
        original = sum(P[h] * q for _, h, q, _, _ in lines)
        cases.append({'name': name, 'pairs_with': pairs,
                      'variables': {'input': {'lineItems': [{'variantId': v, 'quantity': q, 'customAttributes': a}
                                                            for v, _, q, _, a in lines],
                                              'acceptAutomaticDiscounts': True}},
                      'expected_subtotal_usd': usd(expected), 'expected_original_usd': usd(original),
                      'lines_at_zero': ['%s x%d' % (h, q) for _, h, q, z, _ in lines if z], 'expect': note})

    for h in INSTANCE:
        for t in T[h]:
            case('%s %s' % (CASE[h], t['title']),
                 '%s tier %d' % (TEMPLATE[h], t['n']), offer_lines(h, t), shown[(h, t['n'])],
                 'gift lines 100%% off; %s' % ('no tier discount' if t['quantity'] * P[h] == shown[(h, t['n'])]
                                               else 'tier discount "%s"' % t['title']))
            if h != VISOR and t['n'] == 2:
                extra = [(var(a['handle']), a['handle'], 1, False, attrs('addon')) for a in A[h]]
                both = sorted({a['handle'] for a in A[h]} & {g['handle'] for g in t['gifts']})
                case('%s %s + all add-ons' % (CASE[h], t['title']),
                     '%s tier 2 + add-ons %s' % (TEMPLATE[h], ', '.join(a['setting'] for a in A[h])),
                     offer_lines(h, t) + extra, shown[(h, 2)] + sum(P[a['handle']] for a in A[h]),
                     'add-ons at full price (%s)' % ', '.join('%s $%s' % (a['handle'], usd(P[a['handle']])) for a in A[h])
                     + ''.join('; %s: the free units must be on the gift line (_nc_gift), the add-on line (_nc_addon) '
                               'stays charged. If Shopify puts a free unit on the add-on line instead, the storefront '
                               'theme drops the gift line (it removes gift lines that are still charged): see the N12c '
                               'acceptance step' % b for b in both))
    d1, v1 = T[DEVICE][0], T[VISOR][0]
    case('Device %s + Visor %s in one order (one free warranty)' % (d1['title'], v1['title']),
         'D4 usesPerOrderLimit 1; the theme adds the warranty once per cart',
         offer_lines(DEVICE, d1) + offer_lines(VISOR, v1, with_warranty=False),
         shown[(DEVICE, 1)] + shown[(VISOR, 1)], 'exactly one warranty line, at $0.00')
    # The theme step AFTER these checks (N12b): switching the gifts on (N12c). Read-only view of the instances.
    toggle = []
    for h in INSTANCE:
        where = 'Default product' if h == DEVICE else TEMPLATE[h].replace('product.', '').replace('.json', '')
        state = 'ON' if offer(h).get('add_gifts') else 'OFF'
        toggle.append('%s: tick "Add free gifts to the cart" (setting add_gifts, %s today in %s), then Save. '
                      'Template %s.' % (EDITOR % where, state, INSTANCE[h], TEMPLATE[h]))
    tier_carts = ', '.join('%s %s: total_price %d ($%s)' % (CASE[h], T[h][-1]['title'], shown[(h, T[h][-1]['n'])],
                                                             usd(shown[(h, T[h][-1]['n'])]))
                           for h in INSTANCE if h != DEVICE)
    d2 = T[DEVICE][1]
    d2_pouch = [g['quantity'] for g in d2['gifts'] if g['handle'] == POUCH]
    d2_addon = shown[(DEVICE, 2)] + sum(P[a['handle']] for a in A[DEVICE])
    if not d2_pouch or POUCH not in [a['handle'] for a in A[DEVICE]]:
        raise SystemExit('device tier 2 no longer has both a gift pouch row and the add-on pouch: review the N12c '
                         'acceptance step text below')
    pouch_step = ('N12c acceptance, case "%s %s + all add-ons": the gift pouch line (x%d, _nc_gift) at $0.00 and the '
                  'add-on pouch line (x1, _nc_addon) at $%s, total_price %d ($%s). If the gift pouch line is gone, '
                  'Shopify put a free pouch on the add-on line and the theme dropped the gift line: report it to the '
                  'theme team (the merchant decides whether to hide the add-on pouch meanwhile).'
                  % (CASE[DEVICE], d2['title'], d2_pouch[0], usd(P[POUCH]), d2_addon, usd(d2_addon)))
    lib.write_json(OUT + '/verify-draft-orders.json', {
        '_meta': {
            'after_the_discounts_exist': {
                'when': 'PLAN N12b, then N12c. N12b = the checks below, right after all discounts of N12 exist and '
                        'are ACTIVE on Nova, with the theme\'s "Add free gifts to the cart" still OFF in all three '
                        'offers. N12c = switch it ON, only when every N12b check has passed. Never earlier: with the '
                        'setting on and a discount missing or wrong, the theme adds the gifts at full price (it '
                        'removes gift lines that are still charged again, but a "free" gift must never be charged).',
                'steps': [
                    'N12b-1 (setting OFF): run the cases below, fire guard and visor first (stacking and '
                    'minimum-quantity tests, see "order"). Every case must pass; after a D5b/D6b update run all '
                    'cases again.',
                    'N12b-2 (setting OFF): storefront tier carts in the theme preview, added through the offer, '
                    'read /cart.js: %s.' % tier_carts,
                    'N12b-3 (setting OFF): auto-add test. Device %s through the offer: the cart must hold only the '
                    'device line. If Shopify adds a mask, tube or warranty by itself (automatic Buy X Get Y '
                    'discounts can do that on some setups), leave the setting OFF for good (the gifts would be '
                    'added twice) and note it in PLAN.md.' % T[DEVICE][0]['title'],
                ] + ['N12c, only when N12b-1 to N12b-3 passed: ' + s for s in toggle] + [
                    'N12c acceptance (theme preview): each tier of each offer once. In /cart.js every gift line of '
                    'the case (lines_at_zero; line property _nc_gift) must be there with final_line_price 0, '
                    'total_price must equal expected_subtotal_usd, and the browser console must not show "[bundle '
                    'offer] Removed gift lines that were still charged". The theme drops a gift line that is still '
                    'charged, so a correct total alone does not prove the gifts are there.',
                    pouch_step,
                    'If any gift line is missing or charged: turn the setting OFF again at once, fix the discount, '
                    'and repeat N12b.'],
            },
            'what': 'Read-only checks (PLAN N12b), run right after the discounts exist (N12) and BEFORE the theme\'s '
                    '"Add free gifts to the cart" is switched on (N12c): draftOrderCalculate computes a draft order '
                    'WITHOUT saving it. Compare subtotalPriceSet (after line discounts) with expected_subtotal_usd and '
                    'totalLineItemsPriceSet with expected_original_usd, and check that every line in lines_at_zero is '
                    '100% off. US prices; each case is the cart the theme offer adds for the tier named in '
                    'pairs_with, with the offer\'s line properties as customAttributes.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'mutation_text': 'mutation Calc($input: DraftOrderInput!) { draftOrderCalculate(input: $input) { '
                             'calculatedDraftOrder { subtotalPriceSet { shopMoney { amount } } totalLineItemsPriceSet { '
                             'shopMoney { amount } } totalDiscountsSet { shopMoney { amount } } lineItems { title '
                             'quantity originalTotalSet { shopMoney { amount } } discountedTotalSet { shopMoney { amount '
                             '} } } availableShippingRates { title price { amount } } } userErrors { field message } } }',
            'order': 'Run the fire guard and visor cases first: they are the stacking test of D5/D6 (the BUY 4 / '
                     '3 Visors totals) and the minimum-quantity test (the Buy 1 / 1 Visor totals must not drop).',
            'notes': ['acceptAutomaticDiscounts:true asks Shopify to apply automatic discounts to the draft '
                      '(unverified field name; if rejected, test with a real cart on the storefront preview instead: '
                      'add the tier through the offer and read /cart.js total_price and items[].discounts).',
                      'customAttributes are the line properties the theme offer sets (_nc_bundle, _nc_gift, _nc_addon; '
                      'assets/bundle-offer.js). They keep two lines of the same product apart (the gift pouches and '
                      'the add-on pouch) and do not change any price. If the field is rejected, drop it and re-run.',
                      'Add shippingAddress (a US address) to see availableShippingRates and the D7 effect.',
                      'Expected values come from the theme offer settings and the US prices; the builder checked them '
                      'against the US capture (rebuild_config.json display_us).'],
        },
        'cases': cases,
    })
    for name, obj in files.items():
        v = list(obj['variables'].values())[0]
        print(name, obj['_meta']['id'], obj['mutation'], v['title'], v.get('usesPerOrderLimit'),
              json.dumps(v.get('customerGets', {}).get('value', v.get('maximumShippingPrice'))))
    for c in cases:
        print('  case %-55s subtotal %8s original %8s' % (c['name'], c['expected_subtotal_usd'],
                                                         c['expected_original_usd']))


if __name__ == '__main__':
    main()
