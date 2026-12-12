# ClientoraHQ Uptime Monitor

Automated uptime monitoring and demo website health-checking system for ClientoraHQ.

## Monitored Websites

The monitor checks 29 public URLs listed in `urls.yml`:
- 5 main ClientoraHQ websites
- 24 live demo websites

## Features

- HTTP status monitoring
- Redirect destination tracking
- Response time measurement
- TLS certificate expiry monitoring
- GitHub Actions scheduled checks
- Failure and recovery alerts through GitHub Issues
- Daily Playwright demo checks
- GitHub Pages status dashboard

## Safety

- Public URLs only
- GET requests only
- 15-second timeout
- One retry
- No login or form submissions
- No production server credentials

## Project Status

Core monitoring, GitHub Issue alert automation, daily Playwright checks, and the GitHub Pages status dashboard are implemented.

## Features

- GitHub Actions uptime monitoring every 6 hours
- GitHub Issue alerts after 2 consecutive failures
- Duplicate alert prevention and automatic recovery closure
- Automated unit tests and daily Playwright checks
- HTML and JSON test reports
- GitHub Pages status dashboard

## Status Dashboard

https://developmentoperation69.github.io/clientorahq-uptime-monitor/

## Alert Testing

See [ALERT-TEST.md](ALERT-TEST.md) for alert rules and test scenarios.

Run tests with `npm test` or `npx playwright test`.
