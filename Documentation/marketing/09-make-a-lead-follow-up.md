# Make a Quick Follow-up Task

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **View** on the lead.

## What This Does

- Makes a small job that says to get back in touch with this lead.
- It links the task to the lead for you.

## How to Use It

1. Click **Add Follow-up Task**.
2. Wait for “Follow-up task created.”
3. Open **Marketing > CRM > Tasks & Follow-ups**.
4. Find the new task.
5. Use **Edit** if you want another due time or more details.

## What Is Filled In?

- Title: “Follow up with” and the lead's name.
- Type: Follow-up.
- Due time: about 24 hours after you click.
- Related record: this lead.

## Remember

- Every click can create another task. Check the list before clicking again.
- Setting a lead's **Next Follow-up** date is separate from making a task.
- A saved reminder time does not by itself promise an email or pop-up alert.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx` — Add Follow-up Task
- `backend/src/services/crm.service.ts` — `createLeadTask`
