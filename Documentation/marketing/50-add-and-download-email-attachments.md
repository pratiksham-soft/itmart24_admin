# Use Email Attachments

## Where to Open It

- Open `/marketing/email-manager`.

## What Is an Attachment?

- An attachment is a file sent with a message.
- It could be a picture or a document.

## Download a Received File

1. Open the message.
2. Find **Attachments**.
3. Check the filename and file details.
4. Click its download button.
5. Save the file using your browser's download behavior.

## Add Files to a New Email

1. Click **Compose**.
2. Fill the message.
3. Click **Add files**.
4. Pick one or more files.
5. Check the filenames in the list.
6. Click **Remove** beside a file if you chose the wrong one.
7. Click **Send** when the message is ready.

## Forward Original Files

- Open the old message and choose **Forward**.
- Leave **Include original attachments** checked to include its files.
- Clear it if the old files should be left out.

## Current Limits

- New-email attachments are passed to the send service.
- Newly added files in Reply or Forward are not passed by the current page handlers.
- Use new Compose for those files.
- The browser and mail provider can reject large messages. This guide does not promise a fixed attachment size limit.
- This Marketing campaign composer has no attachment picker.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — attachment handlers
- `backend/src/services/adminEmail.service.ts` — attachment download and send functions
