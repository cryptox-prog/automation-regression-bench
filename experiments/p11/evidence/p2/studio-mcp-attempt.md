# ARBP2 Studio and external MCP attempt

The browser operator reported that Studio repeatedly returned `Error: Chat API request failed.` after the Atlassian loading screen. No draft was created and neither registered staging tool was invoked.

The browser reported `net::ERR_CONNECTION_REFUSED` at `127.0.0.1:6274`. The operator stopped before enabling exposure or beginning OAuth. The last observed exposure state was Disabled. The attempt made no exposure change and obtained no grant. Jira and production were untouched.

Both paths stopped before tool invocation. No new execution trace was produced. The earlier native Rovo comparison trace remains the evidence for that separate surface.

## Local Inspector recovery

MCP Inspector 2.13.0, the client version used for the successful B2A check, started with a loopback-only listener and an isolated temporary profile. The local UI returned HTTP 200 at `127.0.0.1:6274`. The local access URL is in a private startup log outside the workspace. Browser-agent reachability, Atlassian OAuth and tool execution still require the browser retry.

## Studio retry

Studio loaded and one unpublished `Untitled Agent — Draft` was created. Configuration stopped on `Error: Chat API request timed out.` while waiting for Edit agent name. The subsequent read-only browser verification returned `Mcp error: -32603: MCP request timed out`. Tool attachment was unverified and neither action executed. No new trace was produced. Leave this draft unpublished and reuse it if Studio testing resumes.

Jira issues, automation and exposure were untouched. Independent external MCP execution passed separately. [External MCP receipt](arbp2-external-mcp.md)
