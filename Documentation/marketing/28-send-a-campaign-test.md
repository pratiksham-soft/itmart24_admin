# Send One Test Email

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Save the draft first.
- Open **View**, or reopen the saved draft, and find **Send Test Email**.

## What This Does

- Sends a real email to one test address.
- It helps you check the saved message before a group send.
- It does not start sending to the campaign audience.

## How to Use It

1. Save your latest draft changes.
2. Enter a valid email address you can check.
3. Click **Send Test** in the detail view, or **Send** in the draft's test box.
4. Wait for the success or error message.
5. Open that mailbox and read the email.

## What the Test Uses

- The campaign's saved sender account, subject, body, and body mode.
- Example recipient details such as Test Recipient and ITMart24.
- A sample unsubscribe URL, not a real recipient's stop-email link.

## Remember

- Unsaved editor changes are not included.
- Test details differ from a selected real lead's preview.
- A success message means the app sent the request successfully; it does not prove inbox placement or reading.
- Check Spam if you do not see it.
- If sending fails, check the saved account and [connection tests](46-test-and-disable-email-accounts.md).

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/CampaignComposerModal.tsx` — `handleSendTestEmail`
- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx` — Send Test
- `backend/src/services/crmEmailCampaign.service.ts` — `sendTestCampaign`
