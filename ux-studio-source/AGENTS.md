# Prototype publishing and team handoff

This repository hosts a public prototype gallery and its visibility admin. Preserve the original Schoolwear root files; scope changes to ux-studio-source/, generated ux-studio/ and the gallery workflow.

## Deliverables

Return research, findings, benefits, risks and the designer brief in the requesting ChatGPT conversation or scheduled-task result. Deploy each completed public-safe prototype to GitHub Pages and return its verified direct URL for sharing with the UX team. A private preview or local file does not complete a hosting request. Report an actual deployment blocker explicitly.

## Source and visibility

Read current source and ux-studio-source/data/gallery-settings.json from main before editing. Preserve existing prototypes and selections. Register new prototypes in ux-studio-source/src/catalogue.json with a unique id, title, bucket, description and supported path. Add either a static assets/prototypes/<id>/index.html build (path /p/<id>/) or an implemented model in src/demos.json (path /demo/<id>/). Include related assets. Do not copy server secrets or private runtime data.

Every reviewed catalogue item is deployed at a direct URL under https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/ . The visible ID list controls homepage cards only. Default new cards hidden by leaving the current visible list unchanged. New items still appear in the admin with working direct share links. Do not increase the settings revision for a source-only addition; revisions protect owner curation requests.

Use Next Fabric by default, with the brand theme for Reiss/Seasons. Label simulations and dated product snapshots. Exclude customer data, credentials, private research, staging addresses, Sierra transcripts and internal audit evidence from public source/output. Hidden items are public, not access-controlled.

## Checks and publication

Run from the repository root:

```sh
python3 ux-studio-source/tests/test-publishing.py
python3 ux-studio-source/scripts/build-pages.py --base-path schoolwear-quickshop/ux-studio --output ../ux-studio
python3 ux-studio-source/scripts/verify-pages.py --directory ../ux-studio --base-path schoolwear-quickshop/ux-studio
```

Commit reviewed source plus generated output. The existing workflow also checks desktop/mobile admin interactions. Verify successful Pages deployment and the actual prototype URL before claiming it is live. Never overwrite an advanced branch without reconciling it. Do not reintroduce any runtime dependency on the retired Sites gallery feed.
