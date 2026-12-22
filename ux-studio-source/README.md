# Next UX GitHub Pages gallery and admin

Public gallery: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/

Admin: https://rnwhitehead80.github.io/schoolwear-quickshop/ux-studio/admin/

The gallery, admin, data and demos are static GitHub Pages files. The original Schoolwear site at the repository root is preserved.

## Publishing selections

1. Select prototypes in the Pages admin and choose Review & publish.
2. Continue to GitHub, sign in as rnwhitehead80, and submit the prepared issue without editing its payload.
3. The owner-only publishing workflow validates the request, rejects stale revisions and unreviewed IDs, commits the new selection, builds Pages and closes the request after verifying the exact revision is live.
4. Return to the admin and Check publication. Failed requests remain open; inspect the Actions run. For stale revisions, discard the old draft and submit a new request.

GitHub authentication never passes through the static app. No passwords, personal access tokens, OAuth secrets or write credentials are stored in browser code. The admin interface is public, but only verified GitHub account ID 345174031 (rnwhitehead80) can publish.

## Source of truth

`ux-studio-source/data/gallery-settings.json` is the only publishing authority. The old Sites feed is no longer polled and cannot overwrite these selections. New POCs must first be reviewed and added to the public catalogue/source. Private studio records, Sierra audits and research are excluded.

Visibility is public curation, not private access control: previously published code remains in public Git history. Demos use labelled product snapshots. Hiding an item removes its homepage card while its direct prototype URL stays available for UX team sharing. All reviewed public prototypes are hosted, including new ones that start hidden from the homepage. The admin includes an Open shareable prototype link for every item.

## Files

- `ux-studio-source/`: reviewed public source and publishing scripts.
- `ux-studio/`: generated GitHub Pages output; do not edit this directly.
- `.github/workflows/sync-ux-gallery.yml`: owner request validation, publication and deployment check.

Run `python3 ux-studio-source/tests/test-publishing.py` and the build/verify scripts from the workflow. GitHub Pages deployment timing varies; the admin does not claim publication until the published revision matches.

## Agent delivery standard

Deliver findings, research, recommendations, benefits, risks and the designer brief in ChatGPT. Host every working customer-facing prototype here and include its exact verified direct Pages URL in the ChatGPT deliverable. The private studio is optional and must not be the only way to read an output. Preserve homepage selections; new prototypes start as hidden cards with working public direct links. Internal evidence and transcripts stay out of this public repository.
