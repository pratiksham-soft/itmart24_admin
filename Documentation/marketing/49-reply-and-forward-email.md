# Reply to or Forward an Email

## Where to Open It

- Open `/marketing/email-manager`.
- Pick an account, folder, and message.

## Reply

1. Click **Reply**.
2. Check the To address.
3. Write your answer above the quoted old message.
4. Check the subject.
5. Click **Send**.
- Reply is an answer to the sender or the message's reply address.

## Reply All

1. Click **Reply All**.
2. Read the To and CC boxes carefully.
3. Remove anyone who should not receive the answer.
4. Write the answer and send it.
- The app builds a shared reply list and tries to leave your own address out.

## Forward

1. Click **Forward**.
2. Fill To with the person who should receive the old message.
3. Add your own note if needed.
4. Choose whether to **Include original attachments**.
5. Check the subject and send.
- Reply subjects normally begin with `Re:`.
- Forward subjects normally begin with `Fwd:`.

## Current Attachment Limit

- The compose box shows Add files for these modes too.
- The current reply and forward send handlers do not pass newly chosen files to the backend.
- Use a new **Compose** message to send new files reliably through this screen.
- Forwarding does support the original message's attachments through its checkbox.

## Remember

- Sending a reply here does not click the CRM campaign's manual Replied button.
- Check campaign tracking separately if you need that event recorded there.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — `openComposeModal`, `handleSendMessage`
- `backend/src/services/adminEmail.service.ts` — reply and forward functions
