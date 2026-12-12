# ClientoraHQ Uptime Monitor — Alert Testing

## Purpose
Verify consecutive failure alerts, duplicate prevention, and recovery.

## Alert Rules
- First consecutive failure: no issue.
- Second consecutive failure: create GitHub Issue.
- Further failures: no duplicate issue.
- Website recovery: close the existing issue.

## Test Results
| Test | Expected Result |
|---|---|
| First failure | No issue |
| Second failure | Issue created |
| Third failure | No duplicate |
| Recovery | Issue closed |

## Automated Tests
Run `npm test` to verify alert threshold, duplicate prevention, and recovery.

## GitHub Actions
The monitor runs every six hours and supports manual execution.
Review Actions logs and the Issues tab for evidence.

## Notes
A controlled test website is used to simulate downtime and recovery.
Production websites are not intentionally modified.
