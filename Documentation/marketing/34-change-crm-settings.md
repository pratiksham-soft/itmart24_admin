# Change the Saved CRM Settings

## Where to Open It

- Menu: **Marketing > CRM > CRM Settings**.
- Address: `/marketing/crm/settings`.

## What You Can Save

- Lead Statuses: names for lead progress.
- Lead Sources: names for where leads came from.
- Deal Stages: names for sale progress.
- Task Types: names for kinds of work.
- Contact Types: names for kinds of contacts.
- Default Currency: a money code, such as USD.
- Assignment Rules: stored rules about ownership.
- Email Campaign Defaults: stored email options.
- CRM Permissions: stored access options.

## Change a Simple List

1. Open CRM Settings.
2. Read the current values.
3. Put commas between list items, such as `New, Contacted, Qualified`.
4. Click **Save Settings**.
5. Wait for the success message.
- Some required lead sources are kept by the backend even if left out.

## The Three Code-style Boxes

- Assignment Rules, Email Campaign Defaults, and CRM Permissions use JSON.
- JSON is a strict way to write names and values.
- A small example is `{"mode":"manual"}`.
- Quotes, commas, and braces must be right.
- These boxes parse while you type. Invalid text can break editing before you can save.
- Have the person who maintains the app help with these boxes.

## Current Limits

- Saving a setting does not prove every screen follows it.
- Most current CRM forms and filters use built-in lists from `defaultCRMSettings`.
- Backend validation also uses built-in allowed values in many places.
- A newly saved status may therefore not appear in a form or be accepted there.
- The routes require admin sign-in; the saved Permissions box is not wired here as a complete per-action permission system.
- Do not assume assignment or campaign-default JSON creates automation on its own.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/CRMSettingsPage.tsx`
- `frontend/src/pages/Marketing/CRM/utils/crmHelpers.ts`
- `backend/src/services/crm.service.ts` — `getCRMSettings`, `updateCRMSettings`
- `backend/src/routes/crm.routes.ts`
