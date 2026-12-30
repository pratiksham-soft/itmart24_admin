# Write and Send a Mailbox Email

## Where to Open It

- Open `/marketing/email-manager`.
- Pick an active account and click **Compose**.

## What This Does

- Sends an ordinary email from the selected mailbox.
- This is separate from a CRM campaign.

## How to Send

1. Check “Sending from” at the top of the compose box.
2. Fill **To** with the recipient's address.
3. Add CC or BCC if needed.
4. Fill **Subject**.
5. Write **Message**.
6. Use **Add files** if you need attachments.
7. Read the addresses and message once more.
8. Click **Send**.
9. Wait for the success or error message.

## Address Boxes Made Easy

- **To:** the main people receiving the email.
- **CC:** other people who can see the shared copy list.
- **BCC:** people receiving a hidden copy.
- Use commas to separate several addresses.
- Addresses must be valid email formats.

## Remember

- To and Subject are required in the screen.
- The backend also requires a message body for a new email.
- **Cancel** closes the box without sending.
- There is no Save Draft or Schedule Send button.
- A successful send is not a promise that the person has read it.
- A copy in Sent depends on the mail provider. The send code does not itself save a copy into the mailbox's Sent folder.
- CRM campaign safety flags belong to the campaign tools; this mailbox composer does not show a CRM lead-safety check.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — compose form and `handleSendMessage`
- `backend/src/services/adminEmail.service.ts` — `sendEmailMessage`
