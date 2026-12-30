# Make an Email Campaign Draft

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Use the create campaign button, or **Edit** on a Draft.

## What You Need

- An active sender account saved in [Email Manager](45-add-and-edit-email-accounts.md).
- At least one sendable lead email, or a saved lead segment with sendable members.

## Make the Draft

1. Fill **Campaign Name** so your team can find it.
2. Pick **Sender Account**.
3. Choose Manual Selection or Saved Segment as the audience source.
4. Pick the recipients using the audience controls.
5. Fill **Subject**.
6. Choose **Body Mode**: HTML or Text.
7. Write the message body.
8. Set **Delay Between Emails**, from 5 to 300 seconds. The starting value is 10.
9. Check the message preview and selected-recipient count.
10. Click **Create Draft** or **Save Draft**.

## Body Mode Made Easy

- **Text:** simple words and lines.
- **HTML:** words with formatting tags.
- HTML helper buttons insert bold, italic, underline, heading, lists, links, or centered text.
- Read the inserted sample text and replace it with your own words.

## What Saving Does

- Saves the message and recipient choices.
- It does not start the group send.
- Name, sender, subject, body, and at least one valid recipient are needed.
- The current composer has no campaign attachment picker or schedule-for-later control.

## Remember

- A later test send uses the saved draft. Save edits first.
- Read [preview and personal words](27-personalize-and-preview-campaigns.md) and [start sending](29-start-and-cancel-campaigns.md) next.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/CampaignComposerModal.tsx`
- `backend/src/services/crmEmailCampaign.service.ts` — create and update functions
