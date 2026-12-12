# ClientoraHQ Uptime Monitor

An automated uptime and demo-link monitoring system for ClientoraHQ public websites. It monitors website availability, detects consecutive failures, manages GitHub Issue alerts, and performs daily browser-based checks using Playwright.

## Project Overview

ClientoraHQ Uptime Monitor provides automated website health checks through GitHub Actions. It includes two monitoring systems:

1. **Uptime Monitoring:** Checks 29 configured public URLs and manages failure and recovery alerts.
2. **Playwright Demo Monitoring:** Performs automated browser checks on five demo websites and publishes results through a live status dashboard.

## Monitored Websites

The uptime monitor checks **29 public URLs** configured in `urls.yml`.

- 5 main ClientoraHQ websites
- 24 demo and test websites

The daily Playwright monitoring system separately checks five selected demo websites.

## Features

### 1. Automated Uptime Monitoring

- HTTP availability checks.
- Monitoring of 29 configured public URLs.
- 15-second request timeout.
- One retry for failed requests.
- Scheduled monitoring every six hours.
- Manual workflow execution through GitHub Actions.
- JSON monitoring results.
- Persistent monitoring state using `state/monitor-state.json`.

### 2. GitHub Issue Alert Automation

- Detects consecutive website failures.
- Creates a GitHub Issue after two consecutive failures.
- Prevents duplicate issues for the same ongoing outage.
- Automatically closes the existing issue after website recovery.
- Uses GitHub REST API for issue management.

### 3. Daily Playwright Monitoring

- Automated browser-based checks using Playwright.
- Monitors five selected demo websites.
- Runs daily through GitHub Actions.
- Uses Chromium for browser testing.
- Generates HTML and JSON test reports.
- Uploads monitoring reports as GitHub Actions artifacts.

### 4. Live Status Dashboard

- Displays overall system status.
- Shows total monitored demo websites.
- Displays passed and failed checks.
- Shows the last monitoring time.
- Provides links to monitored demo websites.
- Automatically updates through GitHub Pages deployment.

**Live Dashboard:**  
https://developmentoperation69.github.io/clientorahq-uptime-monitor/

## Monitoring Schedule

| Monitoring System | Schedule |
|---|---|
| Uptime Monitoring | Every 6 hours |
| Playwright Demo Checks | Daily at 08:00 AM PKT |
| Manual Execution | Available through GitHub Actions |

## Alert Rules

| Condition | Action |
|---|---|
| First consecutive failure | No issue created |
| Second consecutive failure | Create GitHub Issue |
| Further failures | Prevent duplicate issue |
| Website recovery | Automatically close existing issue |

## Project Structure

```text
clientorahq-uptime-monitor/
│
├── .github/
│   └── workflows/
│       ├── monitor.yml
│       └── playwright-daily.yml
│
├── playwright/
│   └── demos.spec.js
│
├── scripts/
│   └── generate-status.js
│
├── src/
│   ├── alerts.js
│   └── monitor-with-alerts.js
│
├── state/
│   └── monitor-state.json
│
├── site/
│   ├── index.html
│   └── status.json
│
├── test/
│   └── alerts.test.js
│
├── urls.yml
├── playwright.config.js
├── package.json
├── package-lock.json
├── README.md
└── ALERT-TEST.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/developmentoperation69/clientorahq-uptime-monitor.git
```

Navigate to the project directory:

```bash
cd clientorahq-uptime-monitor
```

Install dependencies:

```bash
npm ci
```

Install Playwright Chromium:

```bash
npx playwright install chromium
```

## Running Tests

Run unit tests:

```bash
npm test
```

Run Playwright demo checks:

```bash
npx playwright test
```

Generate Playwright HTML report:

```bash
npx playwright show-report
```

## GitHub Actions

The project uses two GitHub Actions workflows:

**1. Uptime Monitoring – `monitor.yml`**

- Runs every six hours.
- Supports manual execution.
- Performs website availability checks.
- Evaluates consecutive failure alerts.
- Creates or closes GitHub Issues.
- Saves monitoring state.
- Uploads JSON monitoring results.

**2. Daily Playwright Monitoring – `playwright-daily.yml`**

- Runs daily at 08:00 AM Pakistan time.
- Executes browser-based demo checks.
- Generates HTML and JSON reports.
- Updates the status dashboard.
- Deploys the dashboard to GitHub Pages.

## Documentation

- `README.md` – Project overview, setup, features, and usage.
- `ALERT-TEST.md` – Alert testing procedures and expected results.

## Safety

- Public URLs only.
- GET requests only.
- 15-second timeout.
- One retry for failed requests.
- No login or form submissions.
- No production server credentials.
- No intentional modifications to production websites.
- Controlled test website used for downtime and recovery verification.

## Testing Results

- Configured uptime URLs: 29.
- Playwright demo checks: 5.
- Playwright checks passed: 5/5.
- Unit tests passed: 11/11.
- Failure alert creation: Verified.
- Duplicate alert prevention: Verified.
- Automatic recovery handling: Verified.
- GitHub Pages dashboard deployment: Successful.
- Scheduled workflow executions: Successfully verified.

## Project Status

**Status: Core Implementation, Automation, Documentation, and Functional Testing Completed.**

The project includes automated uptime monitoring, GitHub Issue alert management, daily Playwright demo checks, and a live GitHub Pages status dashboard.

## Repository

**GitHub:**  
https://github.com/developmentoperation69/clientorahq-uptime-monitor

**Live Status Dashboard:**  
https://developmentoperation69.github.io/clientorahq-uptime-monitor/
