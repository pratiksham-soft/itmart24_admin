# Test or Remove an Email Connection

## Where to Open It

- Open `/marketing/email-manager`.
- Pick an account, then open **Account Settings** to test it.

## Test a Saved Connection

1. Save the account first.
2. Reopen Account Settings.
3. Click **Test IMAP**, **Test SMTP**, or **Test Both**.
4. Read the separate receiving and sending results.

## What Each Test Means

- **IMAP:** checks the connection used to read messages.
- **SMTP:** checks the connection used to send messages.
- **Both:** checks each side.
- Tests use the saved account details, not unsaved changes in the form.
- A connection test is separate from sending a real test campaign.
- If one side fails, check that side's host, port, security choice, username, and password.

## Two Ways to Stop Using an Account

- In Account Settings, turn off **Account is active** and save to keep an inactive record.
- Use **Disable Account** in the account panel to remove the connection from the normal list.

## Disable Account

1. Pick the right account.
2. Click **Disable Account**.
3. Confirm the prompt with its email address.
4. Wait for the success message.
- The backend makes it inactive, clears its default flag, and hides it from the account list.
- This does not delete the actual mailbox at the mail provider.
- There is no restore button for this hidden connection in the current screen.
- Campaigns using it may need another active sender.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — account tests and disable handler
- `backend/src/services/adminEmail.service.ts` — `testEmailAccountConnections`, `deleteEmailAccount`
