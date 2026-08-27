# M0A Proportional Build-Gate Override

- Date: 2026-08-26
- Owner: Mic
- Decision: **Override the M0A Build Gate proportionally and proceed to the sentinel-backed Mic app checkpoint.**
- Basis:
  - terminal closure review found zero P0 and zero P1;
  - both disputed launcher runtime behaviors passed the reviewer's source-only probe;
  - isolation/source-freeze/acceptance lanes are green;
  - the sole residual P2 is durable test specificity, not demonstrated product risk.
- Nonblocking debt:
  1. add a literal absent-`child.pid` launcher test rather than only a nonnumeric PID;
  2. compare `result.profileRoot` to exact `getExpectedProfileRoot(profileId)` rather than suffix only.
- Gate ruling: M0A Build Gate `passed_by_owner_override`.
- Acceptance remains open for the prepared sentinel-backed app card.
- No source edit, new dispatch, or correction is authorized by this ruling.
