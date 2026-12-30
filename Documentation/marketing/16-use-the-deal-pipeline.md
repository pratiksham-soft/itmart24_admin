# Move a Deal Along the Pipeline

## Where to Open It

- Open `/marketing/crm/deals`.

## What Is a Pipeline?

- Think of a row of boxes.
- Each box is one step toward a sale.
- Each deal is a card in one box.

## The Usual Steps

- **New:** the possible sale is new.
- **Qualified:** it looks like a useful match.
- **Demo Scheduled:** a show-and-tell is planned.
- **Proposal Sent:** an offer has been shared.
- **Negotiation:** people are talking about the offer.
- **Won:** the sale is marked as won.
- **Lost:** the sale did not happen.

## Move a Card

1. Find the deal in **Pipeline View**.
2. Use the stage selector on its card.
3. Pick the new stage.
4. Wait for the “Deal moved” message.
- The board uses a selector; it does not implement dragging cards between columns.

## Change the View

- **Table View** shows rows with stage, value, probability, and expected close date.
- **Pipeline View** brings the cards back.
- Search and the Stage filter help narrow both views.
- Edit and Delete controls are available on the board and in the table.

## Remember

- Changing a stage records progress. It does not collect a payment.
- The board's counts and amounts describe the deals loaded on this page.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/DealsPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/PipelineBoard.tsx`
- `backend/src/services/crm.service.ts` — `updateDealStage`
