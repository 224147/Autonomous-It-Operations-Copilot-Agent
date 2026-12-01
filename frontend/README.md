# TroubleshootAI Copilot frontend

React + TypeScript + Vite + Tailwind CSS starter.

## Run locally
1. Install Node.js 20+.
2. Extract this zip and open the project folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite (usually http://localhost:5173).

## Build
`npm run build`

## Included pages
- Home / Welcome
- Chat Assistant
- New Investigation
- Investigation workspace and progress
- Investigation history
- Knowledge Base
- Templates
- Settings

## Current status
This is a frontend prototype with client-side interactions and demo data. It is not connected to FastAPI, LangGraph, live data sources, persistent storage, SSE/WebSockets, or real remediation execution. File selection is local to the browser; it does not provide backend access to arbitrary local file paths.

Keep future API calls in a dedicated service layer and agree typed request/response contracts with the backend team before integration.
