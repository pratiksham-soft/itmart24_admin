# How Website Requests Reach CRM Leads

## Where to See Them

- Open **Marketing > CRM > Leads**.
- Address: `/marketing/crm/leads`.

## What This Does

- The backend can save a lead when a connected website request is submitted.
- Two connected request types in this project are Custom Portfolio and Founder Vendor leads.
- This happens through the request services, not a separate Add button in the Marketing menu.

## What the Services Save

- The original request details.
- A new CRM lead, or an update to a matching active lead.
- Helpful tags and notes about the request.
- Source and follow-up context supplied by that service.

## How a Match Is Found

- The services look for an active lead with the same business email or website.
- If one is found, they update that record and append request context.
- Otherwise, they create a new lead.
- An update can also reset source, status, or priority using that request service's rules.

## What to Do in CRM

1. Search for the person's email, company, or website.
2. Read tags and notes to understand the request.
3. Open View to check the lead.
4. If Custom Portfolio is available, open that tab for the linked details.
5. Add a note or follow-up task for your next step.

## Remember

- A source choice in a manual form does not prove an automatic connection exists for that source.
- The Marketing pages do not submit these public website forms for the person.
- This documentation describes the local services; it does not confirm a live website submission was received.

## Code Used for This Guide

- `backend/src/services/customPortfolioLeads.service.ts`
- `backend/src/services/founderVendorLeads.service.ts`
- `backend/src/services/crm.service.ts` — linked request reader
