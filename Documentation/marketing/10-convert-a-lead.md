# Turn a Lead into Linked CRM Records

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **View**, then **Convert Lead**.

## What Convert Means

- Imagine moving a new friend's details into your address book.
- CRM keeps the lead and links it to useful records.
- This button also asks CRM to make a deal.

## What Happens

- CRM reuses a contact with the same email when it finds one.
- Otherwise, it makes a contact using the lead's details.
- If the lead has a company name, CRM reuses a matching company or makes one.
- CRM makes a linked deal if the lead does not already have a converted deal.
- The lead's status becomes **Converted**.
- CRM saves an activity entry.

## Check the Result

1. Wait for the success message.
2. Reopen or refresh the lead if the old status is still shown.
3. Open **Contacts** to check the person.
4. Open **Companies** to check the business, if there was one.
5. Open **Deals / Pipeline** to check the opportunity.

## Remember

- Conversion does not mean a sale is won or money has arrived.
- The new deal starts at New unless a different stage is supplied through the backend.
- The normal button uses the lead's estimated value and currency for the deal.
- Previously saved conversion links are reused.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx` — Convert Lead
- `backend/src/services/crm.service.ts` — `convertLead`
