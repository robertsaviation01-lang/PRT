# PRT Programme Action List

This folder contains a lightweight web app that consolidates the four source documents into one editable action register and Gantt chart.

## What it does

- Uses an adjustable contract start date with a default of 1 May 2026.
- Aligns governance, compliance, production, testing, delivery, training and support tasks in one list.
- Supports owner, status, progress and note updates in the browser.
- Supports shared persistence through a bundled Node server and shared JSON state file.
- Renders a responsive Gantt view for desktop and smartphone browsers.
- Lets users export and import updates as JSON.

## Open the app

For shared persistence, start the bundled server and open the URL it prints:

```powershell
npm start
```

Then browse to `http://localhost:3000` on the host machine, or `http://<server-name>:3000` from other devices on the same network.

For local-only viewing, `index.html` can still be opened directly in a browser.

## Shared state

- Shared updates are stored in `data/shared-state.json`.
- The client automatically polls for fresh changes every 30 seconds and pushes edits after short pauses.
- Conflict handling is last-write-wins with version checks; if another user saves first, the client reloads the latest state.

## Annex integration

- Annex 3 and Annex 4 PDFs are now included as timeline sources in the Phase 4 delivery tasks.
- PRT Aircraft Dates.xlsx in the workspace root is now used as the primary date baseline for aircraft 1/2/3 export, build/test, and final transfer windows.
- PRT Aircraft Dates.xlsx values are treated as master fixed dates in the app for T0 and all AC1/AC2/AC3 schedule rows.
- AC1 does not include a PMI 1 / PMI 2 row, matching the workbook baseline.
- Aircraft schedule rows from the workbook are represented 1:1 as explicit tasks in the action list (including T0 contract award and each AC1/AC2/AC3 line item).
- Excel-derived IDs now use human-readable task keys (`T0-01`, `AC1-01..04`, `AC2-01..05`, `AC3-01..05`).
- The action table includes a dedicated `Schedule Source` column to show provenance for each row.
- Required delivery windows are aligned in the schedule model as:
	- Aircraft 1 final preparation and transfer ending 30 Sep 2026
	- Aircraft 2 final preparation and transfer ending 25 Jun 2027
	- Aircraft 3 final preparation and transfer ending 05 Apr 2028

## Notes

- The Node server is deliberately minimal and suitable for internal use on a trusted network.
- For stronger authentication, audit history, or internet-facing deployment, move the API to a managed backend or Microsoft 365 data source.