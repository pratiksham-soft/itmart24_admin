# Read the CRM Activity Story

## Where to Open It

- Menu: **Marketing > CRM > Activities**.
- Address: `/marketing/crm/activities`.

## What This Does

- Activities is a story of things that happened in CRM.
- For example: a lead was added, a note was written, or a deal changed stage.

## How to Use It

1. Open Activities.
2. Read the newest events.
3. Type in search to find an event.
4. Use **Activity Type** to pick a kind of event.
5. Use **Entity Type** to pick lead, contact, company, deal, campaign, or segment.
6. Click **Reset** to clear the choices.

## What an Event Can Show

- A title and short description.
- The kind of action.
- Who did it, when that information is saved.
- When it happened.

## Remember

- This screen reads events. It has no Add, Edit, or Delete event form.
- It loads up to 50 matching events.
- It has no button to open older pages of events.
- The backend can create activities as other CRM actions happen.
- Use this main page instead of the unfinished Activities tab inside a lead.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/ActivitiesPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/ActivityTimeline.tsx`
- `backend/src/services/crm.service.ts` — activity functions
