"""Build checkout/branding.json: a checkoutBrandingUpsert input for Nova, built from the storefront look.

FALLBACK only: PLAN N14 copies the SOURCE store's own checkout branding first (S2 CheckoutProfiles + Branding).
Inputs (parsed only): the new theme's config/settings_data.json (colours, fonts, radii, logo, favicon), the measured
live tokens build/specs/global/tokens.json (cross-check, buttons) and the Nova file ids in the scratchpad
opt/nova_files.json. Run: python3 -I build_checkout.py
"""
import sys
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib

SETTINGS = '/home/user/test/novacare-theme/config/settings_data.json'
TOKENS = lib.SCRATCH + '/build/specs/global/tokens.json'
SD = 'novacare-theme/config/settings_data.json'
TOK = 'build/specs/global/tokens.json'


def font(handle):
    """Shopify font handle (e.g. poppins_n4) -> (family name, weight)."""
    name, style = handle.rsplit('_', 1)
    return name.replace('_', ' ').title(), int(style[1:]) * 100


def main():
    s = lib.load_json(SETTINGS)['current']
    tok = lib.load_json(TOKENS)
    files = {f['filename']: f for f in lib.load_json(lib.SCRATCH + '/opt/nova_files.json')}

    def file_id(setting):
        name = s[setting].split('shopify://shop_images/', 1)[1]
        f = files.get(name)
        return name, (f['id'] if f else '<<GID:file:%s>>' % name)

    navy, white, text, bg2 = s['color_button'], s['color_background'], s['color_text'], s['color_background_2']
    for key in ('color_accent', 'color_link'):
        if s[key].upper() != navy.upper():
            print('note: %s %s differs from color_button %s (brand = color_button, accent = color_link)'
                  % (key, s[key], navy))
    if tok['colors']['accent'].upper() != s['color_accent'].upper():
        print('note: tokens accent %s differs from settings %s' % (tok['colors']['accent'], s['color_accent']))
    body_font, body_w = font(s['type_body_font'])
    head_font, head_w = font(s['type_heading_font'])
    if body_font != head_font:
        print('note: body font %s and heading font %s differ' % (body_font, head_font))
    logo_name, logo_id = file_id('logo')
    fav_name, fav_id = file_id('favicon')
    btn = {'background': navy, 'text': s['color_button_text'], 'border': navy,
           'hover': {'background': navy, 'text': s['color_button_text'], 'border': navy}}
    btn2 = {'background': white, 'text': navy, 'border': navy, 'hover': {'background': white, 'text': navy, 'border': navy}}
    control = {'background': white, 'text': text, 'accent': s['color_link']}
    case = 'UPPER' if s.get('button_uppercase') else 'NONE'
    btn_type = {'font': 'PRIMARY', 'weight': 'BOLD', 'letterCase': case}
    out = {
        '_meta': {
            'status': 'FALLBACK. PLAN N14 first copies the SOURCE store\'s own checkout branding (S2 CheckoutProfiles + '
                      'Branding answers). Use this file only if the source branding cannot be read (no access, empty '
                      'answer), and only with the merchant\'s OK: the checkout is global and buyers see the change at '
                      'once.',
            'what': 'checkoutBrandingUpsert input for Nova\'s published checkout profile, built from the storefront look '
                    '(the new theme\'s settings and the measured live tokens). The checkout itself was never captured '
                    '(checkout host blocked in the build session): compare with the source checkout by hand '
                    '(checkout/checkout.md, "Compare").',
            'api_version': lib.API_VERSION,
            'shapes': lib.SHAPES_NOTE + ' Some checkout branding fields may be limited to certain Shopify plans; if the '
                      'mutation is refused, apply the same values by hand in the checkout editor (checkout/checkout.md).',
            'mutation_text': 'mutation Branding($checkoutProfileId: ID!, $checkoutBrandingInput: CheckoutBrandingInput!) '
                             '{ checkoutBrandingUpsert(checkoutProfileId: $checkoutProfileId, checkoutBrandingInput: '
                             '$checkoutBrandingInput) { checkoutBranding { designSystem { colors { global { brand accent '
                             'critical success } } cornerRadius { small base large } } customizations { header { logo { '
                             'image { url } maxWidth } } primaryButton { cornerRadius } orderSummary { colorScheme } } } '
                             'userErrors { field message code } } }',
            'lookup': {
                'query': 'query NovaCheckout { checkoutProfiles(first: 10) { nodes { id name isPublished } } '
                         'logo: node(id: "%s") { ... on MediaImage { id fileStatus image { url width height } } } '
                         'favicon: node(id: "%s") { ... on MediaImage { id fileStatus image { url width height } } } }'
                         % (logo_id, fav_id),
                'pick': 'the profile with isPublished true -> <<GID:checkoutProfile:published>>. Both files must answer '
                        'READY (Nova files from the earlier upload, scratchpad opt/nova_files.json).',
                'before_writing': 'Read Nova\'s current branding (the Branding query of the source extraction, run on '
                                  'Nova with this profile id) and save it as tomorrow/source/NovaBrandingBefore.json so '
                                  'the change can be reverted.',
            },
            'values': [
                {'field': 'colors.global.brand / accent, buttons, links', 'value': navy,
                 'source': SD + ' color_button / color_accent / color_link; ' + TOK + ' colors.accent, buttons.primary.bg'},
                {'field': 'colors.global.critical', 'value': s['color_error'], 'source': SD + ' color_error'},
                {'field': 'colors.global.success', 'value': s['color_success'], 'source': SD + ' color_success'},
                {'field': 'scheme1 (main column): background / text', 'value': '%s / %s' % (white, text),
                 'source': SD + ' color_background / color_text; ' + TOK + ' colors.background, colors.text'},
                {'field': 'scheme2 (order summary): background', 'value': bg2,
                 'source': SD + ' color_background_2. Choice: the storefront\'s secondary background stands in for '
                                'Shopify\'s grey summary column; compare with the source checkout.'},
                {'field': 'primary button: background / text, hover unchanged', 'value': '%s / %s' % (
                    navy, s['color_button_text']),
                 'source': TOK + ' buttons.primary (bg, color) and primary_hover ("colours unchanged")'},
                {'field': 'secondary button: outline', 'value': 'background %s, text and border %s' % (white, navy),
                 'source': TOK + ' core_additions.secondary_button (transparent bg, ring and label in accent)'},
                {'field': 'form controls', 'value': 'background %s, text %s, accent %s, corner radius SMALL' % (
                    white, text, s['color_link']),
                 'source': TOK + ' inputs (bg #FFFFFF, radius 6px); ' + SD + ' input_radius'},
                {'field': 'typography primary (body) / secondary (headings)',
                 'value': '%s %d / %s, headings BOLD' % (body_font, body_w, head_font),
                 'source': SD + ' type_body_font %s, type_heading_font %s; ' % (s['type_body_font'], s['type_heading_font'])
                           + TOK + ' fonts.body (bold 700), fonts.heading (700)'},
                {'field': 'typography.size.base', 'value': s['body_font_size'],
                 'source': SD + ' body_font_size (' + TOK + ' size_desktop_750up). Shopify\'s default is 14; drop '
                                '"size" to keep it.'},
                {'field': 'cornerRadius small / base / large', 'value': '%d / %d / %d px' % (
                    s['input_radius'], s['button_radius'], s['card_radius']),
                 'source': SD + ' input_radius, button_radius, card_radius'},
                {'field': 'buttons: weight BOLD, letter case %s, corner radius BASE' % case, 'value': 'Poppins 700',
                 'source': TOK + ' buttons.primary font and text_transform; ' + SD + ' button_uppercase'},
                {'field': 'header logo', 'value': '%s, max width %d px' % (logo_name, s['logo_width']),
                 'source': SD + ' logo and logo_width; Nova file id from scratchpad opt/nova_files.json'},
                {'field': 'favicon', 'value': fav_name,
                 'source': SD + ' favicon; Nova file id from scratchpad opt/nova_files.json'},
            ],
            'not_set': 'Header alignment and position, footer, dividers, thumbnails and background images keep Shopify\'s '
                       'defaults because the source checkout was not captured; checkout.md lists them for the '
                       'comparison.',
        },
        'mutation': 'checkoutBrandingUpsert',
        'variables': {
            'checkoutProfileId': '<<GID:checkoutProfile:published>>',
            'checkoutBrandingInput': {
                'designSystem': {
                    'colors': {
                        'global': {'brand': navy, 'accent': s['color_link'], 'critical': s['color_error'],
                                   'success': s['color_success']},
                        'schemes': {
                            'scheme1': {'base': {'background': white, 'text': text, 'accent': s['color_link']},
                                        'control': control, 'primaryButton': btn, 'secondaryButton': btn2},
                            'scheme2': {'base': {'background': bg2, 'text': text, 'accent': s['color_link']},
                                        'control': control, 'primaryButton': btn, 'secondaryButton': btn2},
                        },
                    },
                    'typography': {
                        'primary': {'shopifyFontGroup': {'name': body_font, 'baseWeight': body_w, 'boldWeight': 700}},
                        'secondary': {'shopifyFontGroup': {'name': head_font, 'baseWeight': body_w, 'boldWeight': head_w}},
                        'size': {'base': float(s['body_font_size'])},
                    },
                    'cornerRadius': {'small': s['input_radius'], 'base': s['button_radius'], 'large': s['card_radius']},
                },
                'customizations': {
                    'header': {'logo': {'image': {'mediaImageId': logo_id}, 'maxWidth': s['logo_width']}},
                    'favicon': {'mediaImageId': fav_id},
                    'main': {'colorScheme': 'COLOR_SCHEME1'},
                    'orderSummary': {'colorScheme': 'COLOR_SCHEME2'},
                    'primaryButton': {'cornerRadius': 'BASE', 'typography': dict(btn_type)},
                    'secondaryButton': {'cornerRadius': 'BASE', 'typography': dict(btn_type)},
                    'control': {'cornerRadius': 'SMALL'},
                    'expressCheckout': {'button': {'cornerRadius': 'BASE'}},
                    'headingLevel1': {'typography': {'font': 'SECONDARY', 'weight': 'BOLD'}},
                    'headingLevel2': {'typography': {'font': 'SECONDARY', 'weight': 'BOLD'}},
                    'headingLevel3': {'typography': {'font': 'SECONDARY', 'weight': 'BOLD'}},
                },
            },
        },
    }
    lib.write_json(lib.OUT + '/checkout/branding.json', out)
    print('checkout/branding.json: logo %s -> %s, favicon %s -> %s, fonts %s %d / %s %d' % (
        logo_name, logo_id, fav_name, fav_id, body_font, body_w, head_font, head_w))


if __name__ == '__main__':
    main()
