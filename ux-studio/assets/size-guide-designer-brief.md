# PDP size-guide trays — designer brief

Decision: validate contextual guidance within the product decision, with a PDP link opening a modal Size Guide tray. Fit and inspiration links deep-open the matching tab. Return to the same PDP with choices intact; applying a suggestion requires an explicit action.

## Scope
Bras, Curtains, Jeans, Sofas, Mattresses and Bedding. Next Fabric typography, tokens and controls. Mobile bottom sheet; desktop side tray. Use semantic, readable HTML charts and visible tab affordances.

## Customer and business hypotheses
Reduce uncertainty without taking customers out of the buying journey. Test guide-to-PDP completion, qualified add-to-bag and conversion, with exits, returns, accessibility and performance guardrails. No uplift has been measured for these concepts.

## Category rules
- Bras: measuring, fit checks, a constrained starting-size calculator and style examples. Even whole-inch band inputs 30–40 and A–E only; route unsupported inputs to the current Next calculator. Live observed examples: 36/37→36A, 34/37→34C and 36/42→36E. This is not a fitting guarantee.
- Curtains: published per-panel widths, pair contents, pole compatibility and exact available drops. Show overlapping width choices. Do not silently round a requested drop to a longer curtain.
- Jeans: actual product inside-leg lengths take precedence over generic size help. Fit comparison must not change the PDP selection. Do not repurpose another garment’s body chart as a jeans chart.
- Sofas: assembled footprint comparisons do not prove delivery access, circulation or turning clearance. Keep the access checklist separate.
- Mattresses: actual Double dimensions 137×192cm for the captured example differ from nominal UK 135×190cm. Include depth, topper and sheet-pocket checks; comfort is a preference, without medical claims.
- Bedding: keep duvet cover, mattress, fitted sheet and pillowcase dimensions distinct. Show set contents.

## States and acceptance
PDP→tray→each tab→close/return; direct Fit/Style entry; keyboard arrows/Home/End; Escape; trapped dialog focus and focus return; long tabs scroll into view; units conversion retains canonical values; invalid, unsupported and boundary inputs; explicit apply; no-stock combination; image fallback; mobile overflow. No personal measurements are sent to a server. Product data and prices are a 22 December 2026 reference snapshot, not live inventory.

## Evidence and review
Primary source links and product provenance appear in each prototype and in assets/size-guide-content.json. Review calculations and copy with category specialists before testing. Follow WAI-ARIA dialog and tabs patterns. Semantic source content helps discoverability; the prototype does not establish GEO performance or guarantee search/LLM citation.
