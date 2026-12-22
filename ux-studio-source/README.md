# Next UX Prototype Gallery

Public GitHub Pages gallery of 47 customer-facing prototypes. It contains sanitised public examples only: no admin interface, internal research, owner context, private Sierra chat audit or credentials.

Live gallery: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/

The private studio remains the place to manage visibility. A GitHub workflow checks the public selection feed every 15 minutes and rebuilds the static gallery when selections change. GitHub scheduling can be delayed. Browser visitors load gallery files and prototype data from GitHub Pages; they do not call the blocked hosting domain.

Product examples are a dated snapshot. Checkout, account and AI interactions remain simulations where labelled. No production payments or orders are connected.

Build: `python3 scripts/build-pages.py --base-path schoolwear-quickshop/ux-studio --output ../ux-studio --refresh-catalogue`.
Verify: `python3 scripts/verify-pages.py --directory ../ux-studio --base-path schoolwear-quickshop/ux-studio`.

To add a prototype, first sanitise and review its public source. Add its files and metadata to this source collection, then publish. Do not add private studio content or secrets.
