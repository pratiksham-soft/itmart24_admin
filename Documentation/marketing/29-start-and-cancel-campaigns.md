# Start or Stop a Campaign Send

## Where to Open It

- Open `/marketing/crm/email-campaigns`.

## Start Sending

1. Find the saved Draft.
2. Click **Start Sending**.
3. Read **Confirm Campaign Send**.
4. Check sender, recipient count, delay, estimated time, and subject.
5. Check sendable, blocked, invalid-email, and unsubscribed counts.
6. Click **Start Sending** in that box when ready.
7. Read progress in the campaign list or View window.

## What Happens Next

- The server sends messages in the background.
- It waits between emails using the saved delay.
- It checks lead safety again before sending.
- Blocked or unsuitable recipients may be skipped.
- The server must keep running for the job to continue.
- The estimated time is only a rough guide.

## Stop Sending

1. Find a campaign marked **Sending**.
2. Click **Cancel**.
3. Wait for the cancellation message.
4. Check its recipient results.
- This requests that the background job stop.
- It cannot take back messages already sent. A message already being sent may still finish.

## Remember

- Sending requires an active sender, message, sendable recipients, and unsubscribe protection.
- A Completed campaign cannot be sent again as the same campaign. Use Duplicate.
- The page offers Start Sending on Drafts. For another group send, make a new draft copy.
- This tool has no send-at-a-future-time button.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx`
- `backend/src/services/crmEmailCampaign.service.ts` — `sendCampaign`, `cancelCampaign`, background worker
