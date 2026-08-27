# M0A Mic Test Card

> **State:** prepared; use only after the final focused review returns `ACCEPT FOR MIC CHECKPOINT`
> **Goal:** prove the default app is visibly isolated and leaves Mic's selected live-memory sentinel unchanged.

## Primea preconditions

- no prior M0A smoke process remains;
- source-freeze checks are green;
- ordinary acceptance writes to temp and leaves tracked canonical reports unchanged;
- one non-secret live-memory sentinel is selected by Mic and hashed before launch without reading or displaying its contents.

## Exact trial

### 1. Select the sentinel

Mic identifies one pre-existing, non-secret file whose contents should not change during development runs. Primea records only:

- the authorized path;
- its SHA-256 before the trial;
- its SHA-256 after the trial.

No content is printed or copied.

### 2. Launch the default development profile

From `W:\Dev\virtual-pet`:

```text
npm start
```

Expected terminal signal:

```text
[runtime-profile] launching isolated profile id=run-...
[runtime-profile] expected root=C:\Users\micma\AppData\Local\Temp\virtual-pet-isolated-profiles\run-...
```

Expected visible result:

- the transparent pet appears and animates normally;
- offline behavior/dialog remains usable;
- no provider login, permission, credential, or pairing prompt appears.

### 3. Inspect visible authority

Right-click the Virtual Pet tray icon -> **Status** -> **Paths / Sources**.

Expected visible rows:

- `Profile Mode`: `isolated`
- `Profile Root`: one `...\virtual-pet-isolated-profiles\run-...` root
- `Local Root`, `Settings Override`, `Logs Root`, and `Acceptance Root`: all beneath that same profile root
- OpenClaw, Spotify, and FreshRSS: disabled/offline for this profile

Report the exact first mismatch if any row is absent, normal, or outside the root. Do not coach around a missing row; that is a usability/acceptance defect.

### 4. Exercise one local write

Use the tray's **Run Reflection Now** action once, or wait for the automatic local reflection audit already visible in the runtime log.

Expected result:

- the pet remains responsive;
- no connected-service prompt appears;
- the resulting observation target is under `<profile-root>\workspace\memory\`.

### 5. Quit through the product

Tray -> **Quit**.

Expected result:

- the pet and tray icon disappear;
- the launcher exits;
- no Electron process tied to the profile remains;
- the unique profile root remains on disk for inspection.

## Primea post-trial verification

Primea verifies without reading personal content:

1. exact profile process residue is zero;
2. ownership marker exists and matches the run ID/root;
3. Electron/session/log/settings/workspace paths are contained;
4. local reflection/memory and log artifacts exist inside the profile;
5. selected live sentinel SHA-256 equals the pre-launch value;
6. tracked canonical acceptance report hashes remain unchanged.

## Mic ruling

Return one:

- `GO` - visible profile authority and quit behavior matched;
- `CORRECT` - exact first mismatch (no correction cycle is automatically authorized; Primea returns options);
- `RE-SCOPE / STOP`.

## Cleanup

Do not delete the profile root during the trial. Preservation is part of the evidence contract. Any later cleanup must be an exact owner-approved operation against the reported run root.
