# First Forge panel attempt

The operator created E1A-12, a fresh E2A REG-01 Task, and verified To Do, Pending, Medium and an unset Due date. The E0.1 Platform Probe opened with a zero-height frame after reload. The confirmation and run controls did not render. No replay was started.

A later read-only REST check confirmed the complete empty changelog and the expected starting fields. Forge CLI development logs for the requested window returned no log entries. The cause of the render problem was not verified.

## Retry after 4.1.0 deployment

The operator reloaded E1A-12 and reopened the issue panel. The frame remained blank. The browser console reported:

```text
Failed to open iframe bridge TimeoutError: Handshake timeout: no response within 20000ms
```

No regression controls rendered, no invocation result was available, and the operator left the fixture untouched. This is a blocking failure in the observed panel path. The browser, host and application factors underlying the handshake remain unverified.
