# Put Each Person's Details in an Email

## Where to Open It

- Open a campaign draft at `/marketing/crm/email-campaigns`.
- Find the message editor and **Preview Email**.

## What This Does

- A token is a little blank that the app fills in.
- Example: `Hello {{firstName}}` can become “Hello Sam”.

## Tokens in the Editor

- `{{firstName}}`: first name.
- `{{lastName}}`: last name.
- `{{address}}`: saved address.
- `{{companyName}}`: company name.
- `{{jobTitle}}`: job title.
- `{{website}}`: website address.
- `{{email}}`: recipient email.
- `{{unsubscribeUrl}}`: the person's stop-email link.

## How to Preview

1. Choose recipients.
2. Write a subject and body.
3. Insert tokens where needed.
4. Pick a person in the preview selector.
5. Read the subject and message as that person would see them.
6. Check another person too.

## Remember

- Missing saved details can become blank words. Read the sentence after the blank is filled.
- The editor's unsubscribe preview address is a sample link.
- Real sending adds recipient tracking and unsubscribe handling.
- For an HTML stop link, put `{{unsubscribeUrl}}` in the link address and clear words such as “Unsubscribe” in the link text.
- A preview does not send an email.
- Preview rendering is not a promise that every mail app will display the same layout.
- Read [send a test](28-send-a-campaign-test.md) to check the saved message in a real mailbox.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/CampaignComposerModal.tsx` — token options and preview
- `backend/src/services/crmEmailCampaign.service.ts` — template rendering
- `backend/src/services/crmEmailTracking.service.ts` — tracked messages
