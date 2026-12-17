# Photography Demo – Bug Report

**Demo:** Photography  
**URL:** https://star-anonymus.github.io/chq-niche-sites/ahsan-ali/photographers/

## Issue
The `phone` query parameter is correctly used in WhatsApp links, but the phone number is not displayed in the visible page content.

## Test Parameters
- name: Test Monitor
- city: Lahore
- phone: 03001234567

## Test Results
- HTTP Status: 200
- Name personalization: PASS
- City personalization: PASS
- WhatsApp number: PASS (`923001234567`)
- WhatsApp message personalization: PASS
- Phone visible on page: FAIL
- Browser console errors: 0

## Expected Behavior
The phone number supplied through the `phone` query parameter should also appear in the visible contact section of the demo.

## Actual Behavior
The name and city are displayed, and WhatsApp links are personalized, but the phone number is missing from the page.

**Status:** Reported for developer review.
