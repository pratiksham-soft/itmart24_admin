# Stop Contact and Read Email Safety Labels

## Where to Open It

- Open `/marketing/crm/leads`.
- Use **View > Block / Unblock**.
- Use **Edit > Email & Campaign Safety** for individual flags.

## Block a Lead

1. Open the lead with **View**.
2. Click **Block**.
3. Read the box and confirm.
4. CRM marks the lead Do Not Contact and excludes it from campaign sending.

## Unblock a Lead

1. Click **Unblock**.
2. Read and confirm.
3. CRM still checks other safety flags before allowing a campaign email.
- Unblocking does not make an invalid email valid or remove every other block.
- These flags do not control a person's own phone or a separate mail app.

## What the Flags Mean

- **Unsubscribed:** the person asked to stop campaign emails.
- **Bounced:** a delivery failure was saved.
- **Spam Complaint:** the message was reported as unwanted.
- **Do Not Contact:** CRM should stop contact attempts.
- These stop campaign sending when set as blocking flags.
- **Email Consent Status** records the contact basis: unknown, opted_in, legitimate_interest, unsubscribed, or do_not_contact.
- A readiness label is a software check. It does not prove someone agreed to receive email.

## Simple Label Meanings

- **No Email:** no main address is saved.
- **Ready:** the current safety checks pass.
- **Needs Review:** check the lead before using it.
- **Hard Bounced:** a lasting delivery failure, such as a missing mailbox.
- **Soft Bounced:** a temporary delivery problem.
- **Technical Bounce:** a mail setup or delivery system problem.
- **Auto-reply Received:** an automatic answer, such as an away message.
- Automatic soft or technical bounce handling does not always set the blocking Bounced flag.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/LeadFormModal.tsx`
- `backend/src/services/crm.service.ts` — `setLeadBlocked`, `computeLeadCampaignSafetyState`
- `backend/src/services/crmBounceInbox.service.ts`
