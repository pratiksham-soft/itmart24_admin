# Mark a Reply or Bounce, or Retry a Failed Email

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Click **View** and find a recipient row.

## Mark a Reply

1. Check that the person really replied.
2. Click **Replied** on that row.
3. Wait for the result to refresh.
- This records a reply event. It does not write or send a reply message.

## Mark a Bounce

1. Check the delivery-failure notice.
2. Click **Bounced** on the right recipient.
3. Wait for the result to refresh.
- This records a bounce. It does not resend the message.
- The page's simple button does not ask for a bounce type or reason.
- The backend also supports complaint, unsubscribe, and Do Not Contact actions, but this row only shows Replied and Bounced buttons.

## Retry a Failed Email

1. Wait until the campaign is no longer Sending.
2. Find a recipient whose status is **failed**.
3. Read and fix the cause, such as a sender connection problem.
4. Click **Resend**.
5. Check the refreshed result and any error.
- Resend appears only for failed recipients when the campaign is not Sending.
- The address must still be valid and pass contact-safety checks.
- Resend is a real send attempt. Clicking once is enough while it is working.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx` — recipient actions
- `backend/src/services/crmEmailCampaign.service.ts` — `resendCampaignRecipient`
- `backend/src/services/crmEmailTracking.service.ts` — manual recipient actions
