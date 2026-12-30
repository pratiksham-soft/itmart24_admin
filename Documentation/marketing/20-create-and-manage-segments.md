# Save a Group with Segment Rules

## Where to Open It

- Menu: **Marketing > CRM > Segments**.
- Address: `/marketing/crm/segments`.

## What This Does

- A segment is a group picked by rules.
- Example: “Leads in India who can receive an email.”
- The rules can be used again later.
- The group can change as saved records change.

## Create a Segment

1. Click **Create Segment**.
2. Give it a name.
3. Pick **Entity Type**: leads, contacts, companies, or deals.
4. Pick **Match Type**: all or any.
5. Add rules, or choose a Quick Template.
6. Add a short description if useful.
7. Set an optional **Segment Limit**.
8. Pick sorting or random order.
9. Click **Preview Segment** and check the results.
10. Use the create button to save the group.

## Match Type Made Easy

- **all:** every rule must pass.
- **any:** at least one rule must pass.
- Example: Country is India AND Can Email is true needs **all**.

## Limit and Order

- A limit of 50 keeps at most 50 results.
- Leave the limit blank for no segment limit.
- **Sort By** chooses what decides the order.
- **asc** means smaller or earlier first.
- **desc** means larger or later first.
- **Randomize result order** mixes the order. A new preview may pick a different batch.

## Edit or Delete

- Search by segment name, description, or entity type.
- The screen also shows an Entity Type filter, but the current list backend does not apply it. Use search if that filter leaves the list unchanged.
- **Edit** opens the rules again.
- **View** opens a saved segment preview.
- **Delete** asks before removing the saved segment.
- Only lead segments can be selected in the current email campaign tool.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/SegmentsPage.tsx`
- `backend/src/services/crm.service.ts` — segment functions
