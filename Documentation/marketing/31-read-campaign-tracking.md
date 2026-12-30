# Read Campaign Progress and Email Results

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Click **View** on a campaign.

## What You Can See

- Sender, created time, and campaign status.
- Whether unsubscribe protection is enabled.
- Total, Sent, Failed, and Pending counts.
- A progress bar.
- Blocked, Opened, Clicked, Hard Bounced, Soft Bounced, Technical Bounce, Auto Replies, and Unsubscribed cards.
- Message preview and a test-email box.
- Recipient rows with email, status, open count, click count, and sent time.
- Any saved recipient error message.
- Previous and Next controls for recipient pages.
- **Recent Events:** the latest saved actions, with time, recipient, and event source.
- **Recent Clicks:** the clicked destination addresses and times.
- Those recent lists are short samples. Use the campaign export to gather the available event and click pages.

## Status Words Made Easy

- **pending:** waiting for its turn.
- **sending:** being worked on.
- **sent:** handed to the sending service.
- **failed:** the send attempt had a problem.
- **skipped / blocked:** not sent because a check or rule stopped it.
- **opened / clicked / replied:** an event was recorded.
- **bounced:** a delivery problem was recorded.
- **unsubscribed / complained:** a stop request or complaint was recorded.

## How Tracking Works

- HTML email can use a tiny picture to record an open.
- Tracked links can record a click before opening the real link.
- A real unsubscribe link opens a stop-email page. Confirmation records the stop request.
- Provider events or the separate bounce-inbox processor can add results when those are connected and run.
- The recipient's latest status can change after the original send.

## Remember

- Sent is not proof that a person read the message.
- Picture blocking can hide opens. Mail scanners can create opens or clicks.
- The progress bar includes finished attempts and skipped rows; 100% does not mean 100% delivery.
- The code includes a separate bounce-processing script. Simply viewing the inbox does not run it.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx`
- `backend/src/services/crmEmailTracking.service.ts`
- `backend/src/routes/crmPublicTracking.routes.ts`
- `backend/src/services/crmBounceInbox.service.ts`
