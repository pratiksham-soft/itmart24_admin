# Mark, Star, or Delete an Email

## Where to Open It

- Open `/marketing/email-manager`.
- Pick an account, folder, and message.

## Mark Read or Unread

- Click **Mark Read** to say the message has been read.
- Click **Mark Unread** to leave a reminder to read it later.
- These change the message's read flag in the mailbox.
- Use the Unread filter to find unread messages.

## Star or Unstar

- Click **Star** to mark a message as useful or important.
- Click **Unstar** to remove the mark.
- A star control is also available in the message list.
- Use the Starred filter to find marked messages.

## Delete a Message

1. Make sure the right account, folder, and message are selected.
2. Click **Delete**.
3. Read “Move this email to Trash or delete it?”
4. Confirm to continue, or cancel to keep it.
5. Read the result message.

## What Delete Does

- If a Trash folder is found and you are not already in it, the message is moved there.
- Otherwise, the backend marks the message deleted and closes the mailbox.
- Final removal follows the mail server's behavior.
- Do not assume every delete can be undone.
- The page has no separate Restore button.

## Remember

- These are real mailbox changes, not just local screen labels.
- They can also show up in another mail app connected to the same mailbox.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — read, flag, and delete handlers
- `backend/src/services/adminEmail.service.ts` — mailbox flag and delete functions
