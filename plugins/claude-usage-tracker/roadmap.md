# Claude Quota Tracker — Development Roadmap

**Version:** 0.1.0  
**Project status:** Planning  
**Target platform:** Claude Desktop / Claude Code on macOS  
**Repository:** `claude-quota-tracker`

## 1. Project vision

Claude Quota Tracker is a native Claude Code extension designed to monitor weekly usage limits and estimate the quota consumed by individual tasks.

The project aims to provide:

- Weekly quota usage monitoring.
- Before-and-after usage comparison.
- Estimated quota consumption per task.
- Local usage history.
- Native user interface inside Claude Desktop.

The first release focuses on reliability and measurement accuracy rather than advanced analytics.

## 2. Release strategy

| Release | Scope | Priority |
|---|---|---|
| 0.1.0 | Core MVP | Critical |
| 0.2.0 | Improved task attribution | High |
| 0.3.0 | Analytics and visualizations | Medium |
| 1.0.0 | Stable public release | High |

## 3. Milestone 0 — Technical validation

**Goal:** Verify that the required Claude Code extension APIs are available and suitable.

Tasks:

- [ ] Review official Claude Code plugin documentation.
- [ ] Verify native extension and UI capabilities.
- [ ] Verify available usage APIs.
- [ ] Verify weekly quota data structure.
- [ ] Verify session and turn lifecycle events.
- [ ] Verify local state persistence.
- [ ] Establish supported Claude Desktop versions.
- [ ] Document API limitations.

Acceptance criteria:

- All required APIs have been verified against current official documentation.
- No undocumented API is treated as a guaranteed dependency.
- A minimal technical prototype is feasible.

## 4. Milestone 1 — Project foundation

**Goal:** Establish the repository and plugin structure.

Tasks:

- [ ] Create GitHub repository.
- [ ] Configure repository metadata.
- [ ] Define source directory structure.
- [ ] Add plugin manifest.
- [ ] Configure extension entry points.
- [ ] Configure development environment.
- [ ] Add README and contribution guidelines.
- [ ] Configure automated tests.

Acceptance criteria:

- Repository structure is documented.
- Plugin can be loaded in a development environment.
- Basic validation and test commands are available.

## 5. Milestone 2 — Weekly usage monitor

**Goal:** Read and normalize weekly quota information.

Tasks:

- [ ] Implement usage data adapter.
- [ ] Identify weekly quota entry.
- [ ] Read percentage used.
- [ ] Read reset timestamp when available.
- [ ] Handle missing or unavailable usage information.
- [ ] Handle malformed API responses.
- [ ] Add unit tests.

Acceptance criteria:

- Weekly usage is correctly identified.
- Missing data does not crash the extension.
- The UI can distinguish valid, stale and unavailable data.

## 6. Milestone 3 — Delta engine

**Goal:** Calculate quota changes between observations.

Formula:

`delta = usage_after - usage_before`

Tasks:

- [ ] Implement snapshot model.
- [ ] Implement delta calculation.
- [ ] Associate snapshots with timestamps.
- [ ] Detect quota resets.
- [ ] Handle negative deltas.
- [ ] Detect overlapping observation intervals.
- [ ] Classify measurement confidence.
- [ ] Add unit tests.

Measurement classifications:

- `measured`: an observation interval can be associated with one activity.
- `ambiguous`: multiple activities or overlapping sessions may have contributed.
- `unavailable`: insufficient data for a reliable calculation.

Acceptance criteria:

- Delta is calculated in percentage points.
- Resets are not interpreted as negative consumption.
- Ambiguous measurements are clearly identified.

## 7. Milestone 4 — Task tracking

**Goal:** Associate usage observations with task activity.

Tasks:

- [ ] Define task lifecycle.
- [ ] Identify task start and completion signals.
- [ ] Capture initial usage snapshot.
- [ ] Capture final usage snapshot.
- [ ] Associate snapshots with task identifiers.
- [ ] Handle interrupted tasks.
- [ ] Handle multiple turns within a task.
- [ ] Handle concurrent sessions.
- [ ] Add integration tests.

Important:

A completed turn is not necessarily equivalent to a completed task. The implementation must not claim exact per-task attribution when the available events only support turn-level observation.

Acceptance criteria:

- Task records have stable identifiers.
- Incomplete tasks are handled safely.
- Uncertain attribution is explicitly marked.

## 8. Milestone 5 — Native user interface

**Goal:** Display usage information directly inside Claude Desktop.

Tasks:

- [ ] Implement compact usage indicator.
- [ ] Display weekly quota used.
- [ ] Display remaining quota.
- [ ] Display last measured delta.
- [ ] Display measurement confidence.
- [ ] Implement usage history panel.
- [ ] Handle loading and error states.
- [ ] Validate UI compatibility.

Acceptance criteria:

- Interface renders using supported native extension APIs.
- Data updates without disrupting normal Claude Code usage.
- Measurement uncertainty is visible.

## 9. Milestone 6 — Local history

**Goal:** Persist usage observations and task records locally.

Tasks:

- [ ] Define storage schema.
- [ ] Implement local persistence.
- [ ] Store snapshots.
- [ ] Store task records.
- [ ] Store measurement confidence.
- [ ] Implement history retrieval.
- [ ] Handle schema upgrades.
- [ ] Validate data retention and privacy.

Acceptance criteria:

- History survives application restarts.
- Corrupted or missing data is handled safely.
- No cloud synchronization is required for MVP.

## 10. Milestone 7 — MVP validation and release

**Goal:** Deliver version 0.1.0.

Tasks:

- [ ] Run unit tests.
- [ ] Run integration tests.
- [ ] Test with real Claude Code sessions.
- [ ] Validate weekly quota readings.
- [ ] Validate reset handling.
- [ ] Validate task attribution.
- [ ] Test installation and removal.
- [ ] Write installation documentation.
- [ ] Prepare release notes.
- [ ] Publish GitHub release.

Acceptance criteria:

- Plugin installs successfully on supported macOS environments.
- Weekly usage is displayed correctly.
- Delta calculations are reproducible.
- History is persistent.
- Known limitations are documented.

## 11. Post-MVP roadmap

### Version 0.2.0

- Improved task grouping.
- Better multi-session attribution.
- Measurement confidence improvements.
- Export history to CSV or JSON.
- Configuration options.

### Version 0.3.0

- Weekly usage charts.
- Daily and per-task summaries.
- Historical comparisons.
- Usage trends.
- Improved dashboard.

### Version 1.0.0

- Stable extension architecture.
- Complete documentation.
- Compatibility matrix.
- Automated release workflow.
- Public contribution process.
- Security and privacy review.

## 12. Priorities

| Priority | Feature |
|---|---|
| P0 | Weekly quota reading |
| P0 | Delta calculation |
| P0 | Measurement confidence |
| P0 | Local history |
| P0 | Native interface |
| P1 | Better task attribution |
| P1 | Data export |
| P2 | Charts and analytics |
| P2 | Advanced configuration |

## 13. Development principles

1. Prefer official and documented APIs.
2. Never present estimates as exact measurements.
3. Keep all user history local by default.
4. Avoid unnecessary permissions.
5. Keep the extension lightweight.
6. Maintain compatibility with supported Claude Code versions.
7. Test measurement logic independently from the UI.

---

**End of roadmap**
