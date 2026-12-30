# Copy or Delete a Campaign

## Where to Open It

- Open `/marketing/crm/email-campaigns`.

## Make a Copy

1. Find the campaign.
2. Click **Duplicate**.
3. Wait for the new draft to open.
4. Check its name, sender, message, and recipients.
5. Change what you need.
6. Save the draft.

## What a Copy Means

- A new campaign record is made.
- Message and audience settings are copied.
- Recipients are checked again.
- A copied segment campaign uses the segment's current audience.
- The new copy does not inherit the old campaign's delivery history as new sends.
- Duplicating does not send email.
- A copy can fail if it has no sendable recipients.

## Delete a Campaign

1. Make sure you have the right campaign.
2. Click **Delete** on its row.
3. Wait for the success message.
- The current campaign Delete button acts immediately; it has no separate confirmation box.
- A Sending campaign cannot be deleted. Cancel sending first.
- Deleting hides the campaign from the active list.
- It does not remove emails from recipients' inboxes.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx` — Duplicate and Delete buttons
- `backend/src/services/crmEmailCampaign.service.ts` — `duplicateCampaign`, `deleteCampaign`
