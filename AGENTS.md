# Murtime Capacitor

Treat jarikonhei/murtime main as the shared source. Do not hand-edit web/.
For shared features edit the sibling ../murtime clone, test it and commit.
From this project run npm ci, then npm run publish:both to import, test, sync,
commit the snapshot and push both projects, including GitHub Pages.
Confirm web-revision.txt matches the remote web main and gh-pages commit.
For platform-only work edit native/, tools/, android/ or ios/ here.
Run npm run sync:pinned before native builds. Keep credentials, signing
keys and device data out of both repositories. Report platform tests accurately.
