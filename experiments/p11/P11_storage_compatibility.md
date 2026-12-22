# Storage compatibility

P1.0 used the installed app's `arb:v1:` prefix for scenario, revision, run and event records. P1.1 leaves all prior records in place and uses `arb:v1:v2:<scope hash>:` inside the existing storage adapter. The v2 records also carry their own schemas. Environment mappings and supplied export references are project registry records. Private suite, scenario, run and event keys add a hashed Jira account namespace.

P1.0's library did not persist authorship on scenario heads or revisions. P1.1 omits those standalone records from its private library. The original owner can open an existing P1.0 run after project and fixture reauthorization, then explicitly copy its pinned scenario into the private versioned library. Old execution receipts are read-only. The historical E1A mapping is used to check P1.0 fixture identity.

Saving edits writes an immutable version then a new current head. Concurrent edits preserve each saved version, with last writer winning the head. Archive is a confirmed immutable marker. Pinned suite versions and historical receipts survive archival. The admission and fixture/edit claims are strong point-read keys. List queries are eventually consistent and can need a refresh. The prototype caps a collection browse at 400 records with an explicit error above that bound. Introduce a continuation-based UI before larger adoption.

This is additive. There is no destructive migration, automatic fixture deletion or cross-owner evidence backfill. Preserve the installed app storage through the development upgrade. Fresh installs start empty and use administrator designation.
