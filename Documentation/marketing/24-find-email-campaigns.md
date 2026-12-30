# Find an Email Campaign

## Where to Open It

- Menu: **Marketing > CRM > Email Campaigns**.
- Address: `/marketing/crm/email-campaigns`.

## What This Does

- Shows saved group email jobs.
- A campaign has a sender, message, audience, and sending result.
- Use Email Manager for ordinary mailbox messages.

## Find a Campaign

1. Open Email Campaigns.
2. Read the summary cards for total, draft, sending, completed, and failed campaigns.
3. Search by campaign name, subject, or sender email.
4. Use the status filter.
5. Use the page controls to move through the list.

## Status Words

- **Draft:** saved and waiting.
- **Sending:** the server is working through the recipient list.
- **Completed:** the sending job finished. Check recipient results too.
- **Failed:** the job had a problem.
- **Cancelled:** sending was stopped.

## Row Buttons

- **View:** read message details, progress, and recipient results.
- **Edit:** shown for Draft campaigns.
- **Duplicate:** make a new draft copy.
- **Start Sending:** shown for Draft campaigns.
- **Cancel:** shown while Sending.
- **Delete:** shown when the campaign is not Sending.
- Sending progress refreshes while the page is open.

## Remember

- Completed does not mean every person read the email.
- The backend allows some actions that the normal page does not offer as buttons.
- Follow the buttons visible for the campaign's current status.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx`
- `backend/src/services/crmEmailCampaign.service.ts`
