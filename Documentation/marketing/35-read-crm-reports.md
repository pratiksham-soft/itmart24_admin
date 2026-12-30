# Read CRM Reports

## Where to Open It

- Menu: **Marketing > CRM > Reports**.
- Address: `/marketing/crm/reports`.

## What This Does

- Reports help you see how CRM work is going.
- Think of them as a report card for leads, deals, tasks, and campaigns.

## Pick a Time

1. Open Reports.
2. Choose **Last 7 days**, **Last 30 days**, or **Last 90 days**.
3. Wait for the numbers to load.

## What the Reports Mean

- **Total Leads:** leads created in the selected time window.
- **Converted Leads:** those leads now marked Converted.
- **Conversion Rate:** converted leads divided by total leads, shown out of 100.
- **Lead Funnel:** lead counts grouped by current status.
- **Lead Source Report:** lead counts grouped by where they came from.
- **Task Productivity:** task counts grouped by current status.
- **Sales Pipeline Value:** deal counts and saved amounts grouped by stage.
- **Owner Performance:** each owner's assigned leads, won deals, and completed tasks.
- **Campaign Report:** campaign name, status, sent count, and failed count.

## Read the Dates Carefully

- Most sections filter by when a record was created.
- They show its current status, not a history of every change during those days.
- Owner Performance currently uses all available owner records and does not follow the date buttons.
- Pipeline amounts are saved estimates. They are not proof of money received.
- Different currencies are not automatically converted into one currency here.

## Remember

- No data can mean no matching records.
- An error message means the report did not load; it does not mean the count is zero.
- This page has no report download button. Campaign results have a separate export tool.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/ReportsPage.tsx`
- `backend/src/services/crm.service.ts` — `getCRMReports`
