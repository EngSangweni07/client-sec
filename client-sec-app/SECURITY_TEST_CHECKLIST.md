# Manual Penetration Testing Checklist

| Test ID | Test Description | Expected Result | Pass/Fail |
|---|---|---|---|
| PT-001 | Inject XSS payload in text input | Payload sanitized or blocked | |
| PT-002 | Attempt CSRF from external page | Request rejected with 403 | |
| PT-003 | Inject prototype pollution keys (`__proto__`) | Payload rejected | |
| PT-004 | Access protected endpoints without valid session | Access denied (401/403) | |
| PT-005 | Tamper request body manually | Server-side validation blocks invalid data | |
| PT-006 | Replay request with invalid CSRF token | Request rejected with 403 | |
