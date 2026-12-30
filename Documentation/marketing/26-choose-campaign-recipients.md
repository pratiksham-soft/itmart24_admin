# Choose Who Gets a Campaign

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Create or edit a draft.

## Choice 1: Manual Selection

1. Choose **Manual Selection** under Audience Source.
2. Search by name, company, email, website, or tags.
3. Use status, lead type, priority, tags, owner ID, or company filters.
4. Use the recipient load control to fetch matching leads.
5. Tick the email addresses you want.
6. Check **Selected Recipients**.

## Helpful Buttons

- **Select All Filtered:** adds the returned matching lead addresses.
- **Clear Selection:** removes selected choices.
- Remove a selected address if it should not receive the message.
- A lead can have more than one address. Check exactly which ones you selected.
- Select All Filtered makes one request. The backend limits it to 100 matching leads, even though the button asks for more.
- For larger groups, use a saved segment or select more addresses across recipient pages. Check the final selected count.

## Choice 2: Saved Segment

1. Choose **Saved Segment**.
2. Pick a saved lead segment.
3. Wait for the audience preview.
4. Read matched, campaign-ready, sendable, blocked, and applied-limit counts.
5. Check missing-email, invalid-email, unsubscribe, bounce, complaint, and Do Not Contact counts.
- The segment fills the recipient choices for you.
- Only lead segments are supported for campaign sending.
- You need at least one sendable recipient to save this draft.

## Safety Checks Still Apply

- Selecting a record does not bypass its block flags.
- The backend checks addresses and lead safety when saving and sending.
- A draft can keep blocked recipient rows for reporting while excluding them from sending.
- A saved campaign has its own recipient rows. Reopen and save the draft to refresh changed audience choices.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/CampaignComposerModal.tsx`
- `backend/src/services/crmEmailCampaign.service.ts` — recipient and audience functions
