# Look at a Lead and Add a Note

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **View** on a lead.

## What You Can See

- **Overview:** lead details, saved emails, phone numbers, address, and email safety.
- Email type, domain, risk, and readiness labels.
- Counts for sent emails, opens, clicks, and replies.
- Last campaign details and email event times.
- **Notes:** saved written reminders.
- **Custom Portfolio:** appears when the lead has a linked portfolio request.

## Add a Note

1. Click **Add Note**.
2. Type a short reminder, such as “Asked for a demo.”
3. Confirm the prompt.
4. Wait for the success message.
5. Close and reopen the lead to see the latest saved note if it has not appeared yet.

## Other Buttons

- **Add Follow-up Task:** makes a reminder task for about one day later.
- **Convert Lead:** creates or links contact, company, and deal records.
- **Block / Unblock:** changes whether CRM can contact this lead.
- Each of these has its own guide in the [guide list](README.md).

## Parts That Are Still Limited

- The Activities tab currently receives an empty activity list.
- The Tasks tab tells you to open the Tasks page.
- The Deals tab tells you to open the Deals page.
- Use the main Activities, Tasks, and Deals pages to check real records.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx`
- `backend/src/services/crm.service.ts` — `addLeadNote`
