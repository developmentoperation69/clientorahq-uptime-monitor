# ClientoraHQ Uptime Monitor

A lightweight uptime and demo-link monitoring system for ClientoraHQ public websites.

## Monitored Websites

The monitor checks 28 public URLs listed in `urls.yml`:
- 5 main ClientoraHQ websites
- 23 live demo websites

## Planned Features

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

Day 1 setup: URL inventory and repository initialization.
