"""Layer Fabric over the original self-contained prototype exports at build time."""
import html
import re

# Keep this list explicit so an unrelated new POC does not inherit legacy styles.
LEGACY = frozenset("""
after-checkout apple-pay-express-bridge bag-budget-edit build-family-profiles
checkout-experience-lab colour-refinement commerce-vision complete-the-look
cross-brand-journeys customer-checkout-journey gift-finder home-design-consultancy
homeware-discovery-lab homeware-measure-match homeware-pdp-lab intelligent-exchanges
intuitive-login-optimisations lightweight-checkout lingerie-expert men-s-navigation
mobile-vision new-baby-expert order-amendments otp-checkout progressive-checkout
reiss-material-fit-study schoolwear-quickshop shopping-memory shopping-preferences
size-and-fit-platform social-landing-pdp-lab sofa-builder store-to-digital
switch-family-profiles visual-search-2-0 women-s-navigation
""".split())


def _icon(name):
    return ('<svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false">'
            '<use href="../../assets/fabric-legacy-icons.svg#' + name + '-m-default"></use></svg>')


def _icons(text, key):
    if key == 'commerce-vision':
        for symbol, name, label in [('☰','menu','Menu'), ('✕','cross','Close'), ('▢','bag','Shopping bag')]:
            text = text.replace('>' + symbol + '</button>', ' aria-label="' + label + '">' + _icon(name) + '</button>')
        # The original account and favourite controls are visual placeholders.
        for symbol, name, label in [('♡','favourite','Favourites'), ('♙','account','My account')]:
            text = text.replace('>' + symbol + '</button>',
                                ' disabled aria-label="' + label + ' (preview)">' + _icon(name) + '</button>')
        for symbol, name in [('☰','menu'), ('⌂','home'), ('▢','bag'), ('✦','search')]:
            text = text.replace('<b>' + symbol + '</b>', '<b>' + _icon(name) + '</b>')
        text = text.replace('<span>⌕</span>', _icon('search')).replace('<span>◉</span>', _icon('camera'))
        text = text.replace('<span>⌁</span>', '').replace('className="mobSearch"', 'className="mobSearch" aria-label="Open search"')
        text = text.replace('className="go" onClick', 'className="go" aria-label="Search" onClick')
        text = re.sub(r'<link [^>]*fonts\.g(oogleapis|static)\.com[^>]*>', '', text)
    if key == 'sofa-builder':
        text = text.replace('<Icon type="sofa" size={23}/>', _icon('modularsofa'))
        text = text.replace('text-slate-700">×</button>', 'text-slate-700" aria-label="Restart sofa builder">' + _icon('cross') + '</button>')
    if key in {'otp-checkout', 'checkout-experience-lab'}:
        icon = _icon('secure').replace('className=', 'class=')
        text = text.replace('🔒 Secure', icon + ' Secure').replace('<div class="lock"></div>', icon)
    return text


def _local_controls(text):
    # Original standalone exports included a malformed external icon loader.
    # The only call sites are carousel arrows. Use the Next_Revision artwork
    # resolved with fabric_icons.py svg next chevron-{left,right}-m-default.
    arrows = {
        'left': 'm14.05 6 .95.8-4.38 5.2L15 17.2l-.95.8L9 12l5.05-6Z',
        'right': 'M9.95 18 9 17.2l4.38-5.2L9 6.8l.95-.8L15 12l-5.05 6Z',
    }
    for direction, path in arrows.items():
        text = text.replace('<i data-lucide="chevron-' + direction + '" aria-hidden="true"></i>',
                            '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" '
                            'fill="currentColor"><path d="' + path + '"/></svg>')
    text = re.sub(r'<script id="codex-visualization-lucide"[^>]*></script>\s*'
                  r'<script>\s*\(\(\) => \{\s*const initialize = \(\) => \{\s*globalThis\.lucide.*?</script>',
                  '', text, flags=re.S)
    # No current export uses the optional tooltip runtime or its remote imports.
    if not re.search(r'\bdata-tooltip\s*=', text):
        text = re.sub(r'<script>\s*\(\(\) => \{\s*let positioningReady = window\.FloatingUIDOM.*?</script>',
                      '', text, flags=re.S)
    return text


def _decorate(text, key, root):
    if 'data-fabric-poc=' in text:
        return text
    text = text.replace('<html ', '<html data-fabric-poc="' + key + '" ', 1)
    if 'Content-Security-Policy' in text:
        text = _local_controls(text)
        # The standalone visualisations already embed tokens and font binaries.
        # Keep their restrictive policies and never load external assets here.
        common = (root / 'assets/fabric-legacy.css').read_text().split('/* Standalone exports */')[0]
        return text.replace('</head>', '<style data-fabric-legacy>' + common + '</style></head>', 1)
    includes = []
    if 'themes.css' not in text and 'next-theme.css' not in text and ':root {\n  --primary-main:' not in text:
        includes.append('next-theme.css')
    if 'fonts.css' not in text and key != 'reiss-material-fit-study':
        includes.append('fonts.css')
    includes.append('fabric-legacy.css')
    links = ''.join('<link rel="stylesheet" href="../../assets/' + asset + '">' for asset in includes)
    return _icons(text, key).replace('</head>', links + '</head>', 1)


def apply_legacy(text, key, root):
    if key not in LEGACY or 'data-fabric-poc=' in text:
        return text
    if key == 'complete-the-look':
        # This export is a full, sandboxed HTML document inside a srcdoc attribute.
        def frame(m):
            content = _decorate(html.unescape(m[1]), key, root)
            return 'data-srcdoc="' + html.escape(content, quote=True) + '"'
        text, count = re.subn(r'data-srcdoc="([^"]+)"', frame, text, count=1)
        if count != 1:
            raise ValueError('Missing Complete the Look sandbox document')
        text = text.replace('</head>', '<style>html:root{color-scheme:light}html>body{padding:0}</style></head>', 1)
        return text.replace('<html ', '<html data-fabric-poc="' + key + '" ', 1)
    return _decorate(text, key, root)
