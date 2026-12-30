# Connect an Email Account

## Where to Open It

- Menu: **Marketing > Email Manager**.
- Address: `/marketing/email-manager`.

## What This Does

- Connects an existing mailbox to the admin app.
- It does not create a new email address with a mail provider.
- Connected active accounts can also be campaign senders.

## Add an Account

1. Click **Add Account**, or **Add Email Account** on the empty screen.
2. Fill Display Name and Email Address.
3. Fill the IMAP receiving details.
4. Fill the SMTP sending details.
5. Choose default and active options.
6. Click **Save Account**.

## Receiving Details: IMAP

- **Username and Password:** login details for reading this mailbox.
- **Host:** the mail server's address.
- **Port:** the connection number your provider gives you.
- **Secure SSL/TLS:** use the connection choice your provider requires.
- The starting form suggests port 993 with secure connection on.

## Sending Details: SMTP

- **Username and Password:** login details for sending mail.
- **Host, Port, Secure SSL/TLS:** the sending server's settings.
- The starting form suggests port 465 with secure connection on.
- The page also supports provider setups using port 587 with the direct SSL/TLS option off.
- IMAP and SMTP can have different usernames and passwords.
- Use settings from your mail provider; the starting values may not fit your account.

## Other Options

- **Sender Identity:** shows the email address used as the sender.
- **Set as default account:** makes it the preferred starting account.
- **Account is active:** allows mailbox use and sender selection.

## Edit an Account

1. Pick the account at the top of Email Manager.
2. Click **Account Settings**.
3. Change the details.
4. Leave an existing password blank to keep it.
5. Click **Save Account**.
- New accounts need both IMAP and SMTP passwords.
- Read [test and disable accounts](46-test-and-disable-email-accounts.md) next.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — account form
- `backend/src/services/adminEmail.service.ts` — account functions
