# ClientoraHQ Uptime Monitor — Alert Testing

## Purpose
Verify failure alerts, duplicate prevention, and automatic recovery using a controlled test website.

## Alert Rules
- First consecutive failure: no issue.
- Second consecutive failure: create GitHub Issue.
- Further failures: no duplicate issue.
- Third failure (no duplicate): https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49849323252
- Recovery: post a recovery comment and close the existing issue.

## Test Environment
- Test website: https://developmentoperation69.github.io/uptime-alert-test/
- Test repository: https://github.com/developmentoperation69/uptime-alert-test

## Live Test Results

| Test | Actual Result | Status |
|---|---|---|
| Healthy baseline (#39) | 29 successful, 0 failed | PASS |
| First failure (#40) | 28 successful, 1 failed, 0 actions | PASS |
| Second failure (#41) | Issue #2 created | PASS |
| Third failure | No duplicate issue created | PASS |
| Recovery | Comment posted, Issue #2 closed | PASS |

## Evidence

- Healthy baseline: https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49843521681
- First failure: https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49847716287
- Second failure: https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49848264239
- Third failure (no duplicate): https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49849323252
- Recovery: https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49850210883
- Issue #2: https://github.com/developmentoperation69/clientorahq-uptime-monitor/issues/2

- Third failure (no duplicate): https://github.com/developmentoperation69/clientorahq-uptime-monitor/actions/runs/49849323252

## Automated Tests
Run `npm test` to verify alert thresholds, duplicate prevention, and recovery.

## Schedule
GitHub Actions monitoring runs every 30 minutes and supports manual execution.

## Safety
A dedicated test website was used. Production websites were not intentionally modified.
