# Claude Quota Tracker — Technical Documentation

**Version:** 0.1.0  
**Status:** Technical specification  
**Platform:** Claude Desktop / Claude Code on macOS

## 1. Overview

Claude Quota Tracker is a native extension for Claude Code.

Its purpose is to monitor weekly usage limits and calculate the difference between quota observations before and after a task.

The extension provides a native usage indicator and a historical view of recorded activity.

The project is designed to operate locally, without requiring an external server or cloud database.

## 2. Main objectives

The MVP must:

- Read weekly usage information.
- Display quota utilization.
- Calculate usage differences.
- Associate observations with task activity where possible.
- Store usage history locally.
- Display information inside Claude Desktop.

## 3. Scope

### Included in MVP

- Weekly quota monitoring.
- Usage percentage.
- Remaining quota percentage.
- Before-and-after snapshots.
- Delta calculation.
- Task observation records.
- Measurement confidence classification.
- Local history.
- Native UI.

### Excluded from MVP

- Cloud synchronization.
- Billing and monetary cost calculations.
- Usage forecasting.
- Advanced analytics.
- Team dashboards.
- Cross-device synchronization.

## 4. Platform and integration

Target platform:

- macOS.
- Claude Desktop.
- Claude Code.

The implementation must use the official Claude Code extension and plugin mechanisms supported by the target version.

Before development, verify:

- Plugin manifest format.
- Extension registration mechanism.
- Supported lifecycle events.
- Native UI extension APIs.
- Usage API availability.
- State persistence APIs.
- Installation and distribution mechanisms.

Any API names or event schemas used in implementation must be validated against current official documentation.

## 5. Architecture

The system is divided into six logical components.

### 5.1 Usage Monitor

Responsibilities:

- Retrieve current usage information.
- Identify weekly quota data.
- Normalize API responses.
- Detect missing or invalid values.
- Expose a consistent internal data model.

Proposed interface:

```ts
interface UsageSnapshot {
  timestamp: number;
  weeklyPercentUsed: number | null;
  weeklyResetAt: number | null;
  source: string;
}
```

The implementation must tolerate changes in the underlying response format.

### 5.2 Delta Engine

Responsibilities:

- Compare usage snapshots.
- Calculate percentage-point differences.
- Detect resets.
- Reject invalid comparisons.
- Assign measurement confidence.

Formula:

```ts
delta = after.weeklyPercentUsed
      - before.weeklyPercentUsed;
```

Example:

```text
Before: 32.0%
After: 34.5%

Delta: +2.5 percentage points
```

The delta represents an observed quota change, not necessarily an exact causal measurement of one task.

### 5.3 Task Tracker

Responsibilities:

- Identify task boundaries.
- Create task records.
- Associate usage snapshots.
- Track completion and interruption.
- Handle multiple turns.
- Identify ambiguous attribution.

Proposed task model:

```ts
interface TaskRecord {
  id: string;
  startedAt: number;
  completedAt: number | null;
  status: "running" | "completed" | "interrupted";
  beforeSnapshotId: string | null;
  afterSnapshotId: string | null;
  deltaPercent: number | null;
  confidence: "measured" | "ambiguous" | "unavailable";
}
```

A turn and a task must be treated as different concepts.

If the extension cannot reliably identify task boundaries, it must report observation intervals instead of claiming exact task consumption.

### 5.4 History Store

Responsibilities:

- Persist snapshots.
- Persist task records.
- Retrieve historical observations.
- Handle data migration.
- Protect against corrupted data.

The MVP should use the supported local persistence mechanism available to the extension.

The implementation should avoid storing prompts, conversation contents or other unnecessary personal data.

### 5.5 Native UI

The UI has two main views.

**Compact usage indicator**

Displays:

- Weekly quota used.
- Weekly quota remaining.
- Last measured delta.
- Last update timestamp.
- Measurement status.

**History panel**

Displays:

- Task or observation identifier.
- Start time.
- Completion time.
- Delta.
- Confidence classification.

The interface must use supported Claude Code native UI capabilities. It must not depend on unsupported modifications to Claude Desktop internals.

### 5.6 Configuration

The MVP should require minimal configuration.

Potential future settings:

- History retention.
- Display preferences.
- Measurement interval.
- Export options.

## 6. Data flow

The expected logical flow is:

```text
Claude Code session
        |
        v
Usage Monitor
        |
        v
Usage Snapshot
        |
        v
Task Tracker
        |
        v
Delta Engine
        |
        v
History Store
        |
        v
Native UI
```

### Measurement lifecycle

1. A session or task begins.
2. The extension captures the available weekly usage value.
3. The task is observed.
4. A completion or measurement event occurs.
5. A new usage snapshot is captured.
6. The delta engine compares the observations.
7. The result is classified.
8. The record is stored locally.
9. The UI is updated.

If a snapshot is unavailable, the task record must not invent a value.

## 7. Measurement model

### 7.1 Percentage points

The MVP measures changes in percentage utilization.

Example:

```text
Initial utilization: 45%
Final utilization:   48%

Observed delta:      +3 pp
```

The value is expressed in percentage points, not as a relative percentage increase.

### 7.2 Measurement confidence

Three classifications are required.

| Classification | Meaning |
|---|---|
| measured | A usable observation interval can be associated with one activity |
| ambiguous | Other activity may have affected the interval |
| unavailable | Required observations are missing or invalid |

### 7.3 Resets

Weekly quota resets must be detected using the available reset timestamp or other verified signals.

A reset must not be interpreted as negative task consumption.

When a reset occurs between observations, the delta should be marked unavailable or ambiguous unless a reliable calculation is possible.

### 7.4 Concurrent sessions

If multiple sessions can affect the same quota, the tracker must account for possible interference.

The MVP should prefer transparent ambiguity over false precision.

## 8. Proposed repository structure

```text
claude-quota-tracker/
│
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
│
├── hooks/
│   ├── hooks.json
│   └── quota-tracker.mjs
│
├── src/
│   ├── usage/
│   │   ├── usage-monitor.ts
│   │   └── delta-engine.ts
│   │
│   ├── tasks/
│   │   └── task-tracker.ts
│   │
│   ├── storage/
│   │   └── history-store.ts
│   │
│   ├── ui/
│   │   └── quota-panel.ts
│   │
│   └── types/
│       └── index.ts
│
├── tests/
│   ├── usage-monitor.test.ts
│   ├── delta-engine.test.ts
│   ├── task-tracker.test.ts
│   └── history-store.test.ts
│
├── docs/
│   ├── ROADMAP.md
│   └── TECHNICAL-DOCUMENTATION.md
│
├── README.md
├── CHANGELOG.md
├── LICENSE
└── .gitignore
```

This structure is a proposal. Actual entry points and manifest files must follow the verified plugin specification.

## 9. Testing strategy

### Unit tests

Usage Monitor:

- Valid weekly quota response.
- Missing weekly quota.
- Invalid percentage.
- Missing reset timestamp.
- Unexpected response structure.

Delta Engine:

- Positive delta.
- Zero delta.
- Negative delta.
- Reset detection.
- Missing snapshots.
- Invalid timestamps.

Task Tracker:

- Completed task.
- Interrupted task.
- Multiple turns.
- Overlapping activities.
- Missing initial snapshot.
- Missing final snapshot.

History Store:

- Save record.
- Retrieve record.
- Empty history.
- Invalid stored data.
- Migration behavior.

### Integration tests

- Plugin initialization.
- Usage API integration.
- Event lifecycle.
- Snapshot persistence.
- UI update.
- Application restart.

### Manual validation

Test on a real Claude Code installation on macOS.

Compare displayed values with the usage information available in Claude.

## 10. Privacy and security

The MVP should follow these principles:

- Store data locally.
- Do not store prompts or conversation contents.
- Do not collect credentials.
- Do not transmit usage history to external services.
- Request only necessary permissions.
- Document the storage location.
- Provide a way to clear local history.

## 11. Compatibility

The project must maintain a compatibility matrix.

| Component | Requirement |
|---|---|
| macOS | Supported version to be documented |
| Claude Desktop | Tested version to be documented |
| Claude Code | Tested version to be documented |
| Plugin API | Verified version to be documented |

Compatibility must be based on actual testing rather than assumptions.

## 12. Release criteria

Version 0.1.0 is ready when:

- The plugin loads successfully.
- Weekly quota is read correctly.
- Delta calculations pass unit tests.
- Reset behavior is validated.
- Measurement confidence is displayed.
- Local history survives restart.
- The native interface works.
- Installation instructions are complete.
- Known limitations are documented.

## 13. Known limitations

The weekly quota may be affected by activity outside the tracked task or session.

Therefore:

- A quota delta is an observed difference.
- A completed turn is not automatically a completed task.
- Multiple sessions can make attribution ambiguous.
- Missing snapshots prevent reliable calculation.
- Internal API changes may require compatibility updates.

The extension must never present an uncertain estimate as an exact measurement.

---

**End of technical documentation**
