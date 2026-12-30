# Read a Lead's Custom Portfolio Request

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **View** on a lead with a linked request.
- Open **Custom Portfolio**.

## What This Does

- Shows what the person asked for in a custom promotion request.
- This tab is for reading the linked request.

## What You Can Read

- Contact name, business email, and website.
- Product count range: roughly how many products they have.
- Visibility level: how much attention they want.
- Budget range and country, when supplied.
- Follow-up status and request status.
- Product categories and promotion goals.
- The person's message.
- Internal sales notes.
- Source page and submission time.

## If the Tab Is Missing or Empty

- The tab appears only when the lead says it has a custom portfolio request.
- “Loading” means the request is still being fetched.
- “No custom portfolio details” means no linked details were found.
- The CRM lead form does not create or edit this request from this tab.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx` — custom portfolio tab
- `backend/src/services/crm.service.ts` — `getLeadCustomPortfolioByLeadId`
