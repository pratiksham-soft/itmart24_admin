# CRM Dashboard

## Where to Open It

- Menu: **Marketing > CRM > CRM Dashboard**.
- Address: `/marketing/crm`.

## What This Does

- This is a big picture of the CRM.
- Think of it as a scoreboard for people, sales, and jobs.

## Number Cards

- **Total Leads:** saved possible customers or vendors.
- **New Leads:** leads at the New stage.
- **Qualified Leads:** leads marked Qualified.
- **Active Deals:** deals still being worked on.
- **Won Deals:** deals marked Won.
- **Lost Deals:** deals marked Lost.
- **Pending Follow-ups:** tasks due today that are not marked Completed.
- **Overdue Tasks:** unfinished jobs whose due time has passed.
- **Campaigns Sent:** campaign count from the CRM summary.
- **Conversion Rate:** the share of leads marked Converted.

## Pictures and Lists

- **Leads by Source:** where leads came from.
- **Deals by Stage:** how far possible sales have moved.
- **Monthly Lead Growth:** how many leads were added over time.
- **Revenue Forecast:** possible future sale value. It is not money already received.
- **Recent Activity:** recent CRM actions. **View all** opens Activities.
- **Today's Follow-ups:** tasks due today.
- **Task Completion Overview:** completed and pending task counts.
- The current summary treats any task not marked Completed as pending, even if its status is Cancelled.

## Quick Actions

- Buttons open the Leads, Contacts, Companies, Deals, Tasks, and Campaigns pages.
- Use that page's Add or Create button to make the item.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/CRMDashboard.tsx`
- `backend/src/services/crm.service.ts` — `getCRMDashboard`
