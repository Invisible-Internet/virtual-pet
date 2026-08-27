# M0A Owner Closure Exception

- Date: 2026-08-26
- Owner: Mic
- Decision: **Authorize one closure exception: fix 2 P1 findings and 2 P2 findings, then one extra focused review.**
- Scope is exact and closed:
  1. block canonical acceptance-directory aliases unless `--write-canonical` is used;
  2. propagate tagged isolation refusals through main-process memory and diagnostics handling;
  3. make malformed isolated profile settings fail closed;
  4. expand launcher lifecycle coverage for normal/nonzero exit, wait ordering, spawn error, signal forwarding, missing PID normalization, and preserved-root reporting.
- Independent dispatch budget: 3 total; 2 spent, 1 reserved for closure review.
- Correction budget: one explicit owner exception beyond the exhausted original cycle; no further automatic correction.
- Builder: Primea direct, strict TDD.
- Stop: any failed source-freeze check, any scope expansion, or closure reviewer `NO-GO` returns directly to Mic.
- Prohibited: normal/live profile, provider/credential/local-settings inspection, canonical artifact rewrite, app launch before focused checks, M0B/M0C work, commit, push, publication.
