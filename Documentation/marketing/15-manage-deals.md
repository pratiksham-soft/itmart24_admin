# Save a Possible Sale as a Deal

## Where to Open It

- Menu: **Marketing > CRM > Deals / Pipeline**.
- Address: `/marketing/crm/deals`.

## What This Does

- A deal is a sale you hope to make.
- It keeps the possible amount, progress, and expected finish date.

## Add a Deal

1. Click **Add Deal**.
2. Fill **Deal Title**. It is needed.
3. Add Lead Id, Contact Id, or Company Id if you want to link saved records.
4. Pick the stage.
5. Add **Value** and **Currency**.
6. Set **Probability**, from 0 to 100.
7. Add the expected close time and source.
8. Add a description. Add a lost reason if the deal was lost.
9. Click **Create Deal**.

## Small Example

- Title: “Demo Company yearly plan.”
- Value: 100.
- Currency: USD.
- Probability: 50 means an estimated 50 in 100 chance.
- This is an estimate, not a payment.

## Change or Remove a Deal

- Use **Edit** on its card or table row.
- Change the boxes and click **Update Deal**.
- Use **Delete** and confirm to remove the deal from the pipeline.
- Search or use the Stage filter to find it.
- The current page loads up to 100 matching deals.

## See the Stages

- Read [use the pipeline](16-use-the-deal-pipeline.md).

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/DealsPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/DealFormModal.tsx`
- `backend/src/services/crm.service.ts` — deal functions
