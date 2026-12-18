# TIDCS-P0-FINAL — Combined native acceptance record

17 December 2026 | Transcript-derived evidence; original receipt and durable trace readback requested separately.

- Uploaded terminal transcript SHA-256: `37a442c3084ae80ab1dbee8951089845f80972a73dbeec230ff30031277860cf`.
- Run ID: `b8e2f5bfdfda21c9e804aef6e8e9fb97`.
- Receipt: `D:\TIDCS-HOST-RC3\TIDCS-P0-COMBINED-EVIDENCE-1797525304183.json`.
- Host baseline: `050d269a414fd70acb62f992273234fe847c555b`.
- Migration ledger: 181; `0180_tidcs_narration_assets`; SHA-256 `0ef78fb3be9151acc425c2edf8dee09d4e94ef1dc7480ed8a897c4272a0902cb`.
- Supervisor exit 0; host restoration, resource cleanup and environment restoration reported PASS.
- Native combined acceptance and full publisher acceptance within the tested scope: true. All 12 locale journeys completed.
- Actual moderation verified: false; synthetic moderation only: true. Full programme browser acceptance, production mount, provider authorization and release readiness: false. Publication blocked: true.
- Synthetic database retained; temporary R2 fixture removed. Preserve all prior DBs.

## Named checks (37/37 reported PASS)

1. exact accepted 181-entry ledger replayed in fresh local Studio database
2. native candidate host Next build and type validation
3. effective native narration document CSP permits verified blob audio only within scoped Studio policy
4. native authorized Studio navigation and closed narration asset paths
5. six reusable local voice profiles preserve script and exact installed voice
6. native audio preview plays actual generated speech with measured seekable timeline
7. encrypted local audio survives reload; wrong passphrase and stale playback fail closed
8. mobile layout, revoked author denied on reload and no project or publication writes
9. native verified local speech saved through same-origin gateway and committed in PostgreSQL
10. native reload recovers verified custody, exact private WAV and caption timeline
11. native gateway denies cross-project, wrong scope, publication and revoked author
12. native stale-source and archived historical access, mobile layout
13. real copy review and German draft handoff accepted on exact 181-entry local database
14. Studio native reviewed-copy navigation imports server text without creating a draft
15. changed reviewed import is refused before draft creation
16. native publisher import refuses foreign and unreviewed copy
17. all twelve native publisher imports save exact draft text; Arabic and Urdu direction verified
18. native saved publisher draft reopens with exact text and Studio navigation
19. browser-created publisher draft binds exact project asset and immutable digest
20. existing official publisher displays real private PNG after synthetic local screening
21. private attachment preview denies foreign and revoked authors
22. existing publisher cannot change a draft bound to a stored attachment
23. mobile publisher and Studio preserve attachment identity; cancellation revokes preview and retains provenance
24. desktop Studio loads exact saved project, quarantined asset and German official draft
25. browser compares authorized reviewed German copy with exact saved project and official draft
26. browser registration binds authoritative source and displays immutable provenance
27. reload recovers committed job identity without browser storage
28. actual decoder fails closed without moderation and retry uses existing job
29. gateway denies stale session, unexpected routes, queries and foreign project/draft
30. stale project registration refused by authoritative API
31. live role revocation blocks discovery
32. mobile cancellation prevents resurrection and preserves origin
33. stale reviewed copy cannot reopen in publisher after source revision changes
34. one synthetic stored attachment detached; no active attachment or publication
35. same native session preserves exact archived private audio after publisher regression
36. owned Next stopped and previous build restored
37. unchanged 181-entry ledger and no publication writes

## Open observation

The transcript includes `api.unexpected_error` HTTP 500 (trace `82415f80-dcdc-48a1-b597-959f0491a282`) immediately before the bound-draft mutation refusal PASS. The refusal was observed, but the exact source and appropriateness of the error classification are not independently established. Investigate and require intended conflict/denial semantics before production acceptance. Do not reinterpret this as successful publication or full programme readiness.

## Independent readback

In the original extracted P0 package, run the existing read-only `verifyFinished` function from `scripts/p0-combined-trace.mjs` for this run against `D:/TIDCS-HOST-RC3`. Do not rerun the passed rehearsal or delete its database. The current transcript shows the supervisor already completed the same verification; separate readback provides direct confirmation. No production or expenditure approval inferred.
