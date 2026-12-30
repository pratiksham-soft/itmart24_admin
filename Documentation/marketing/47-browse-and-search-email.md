# Open a Mailbox and Read Email

## Where to Open It

- Open `/marketing/email-manager`.

## What This Does

- Reads messages from a connected mailbox.
- The left panel shows folders.
- The middle panel shows messages.
- The preview panel shows the selected message.

## How to Read

1. Pick an active account from the top list.
2. Pick a folder.
3. Click a message.
4. Read From, To, CC when present, subject, time, and message body.
5. Check the attachments section for files.

## Folders

- Common folder names are Inbox, Sent, Drafts, Archive, Spam, and Trash.
- The page tries to match these names to the provider's real folders.
- Available folders depend on the mailbox.
- Seeing Drafts does not mean this composer can save a new draft.
- There is no general move-to-folder or create-folder control in this screen.

## Search and Filters

- Type in the folder's search box.
- **All:** show matching mail without an extra filter.
- **Unread:** show mail not marked read.
- **Starred:** show flagged messages.
- **Attachments:** show messages with files.
- Use the page controls to see more messages.
- Use **Refresh** to reload account information and return to the first message page.
- If the same folder still looks old, switch folders or reopen the page; it is not a live push inbox.

## Remember

- Pick the correct account and folder before changing or deleting a message.
- Read state can depend on how the mail server handles opening a message. Use the explicit Mark Read or Mark Unread buttons when needed.
- An inactive account cannot be used to read or send mail.
- A connection error is different from an empty folder.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — folder, message, and preview panels
- `backend/src/services/adminEmail.service.ts` — mailbox readers
