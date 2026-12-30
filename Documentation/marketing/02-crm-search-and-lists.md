# Find Things in CRM Lists

## What This Does

- Search helps you find a saved item.
- Filters show only the kinds of items you want.
- A page is one small part of a long list.

## How to Search

1. Open Leads, Contacts, Companies, Tasks, or Segments.
2. Type in the search box.
3. Wait a moment for the list to change.
4. Pick filters if you want a smaller list.
5. Click **Reset** to clear the search and filters.

## Move Through the List

- **Rows per page** lets you show 10, 20, or 50 items.
- **Next** opens the next group.
- **Previous** goes back.
- A new search or filter takes you back to page 1.

## Buttons on a Row

- **Edit** opens the item's form.
- **Delete** asks before removing the item from the active CRM list.
- **Cancel** in the delete box keeps the item.
- Some lists also have **View**. Read that feature's guide before using it.
- On Tasks, **View** actually marks a task completed.

## Other Lists Work a Little Differently

- Deals has Pipeline and Table views and loads up to 100 matching deals.
- Activities shows up to 50 matching events and has no next-page control.
- Campaigns, Blogs, and Email Manager have their own controls.

## If Nothing Appears

- Clear the filters.
- Read any error shown above the list.
- An empty list can simply mean nothing matches.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/CRMEntityPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/CRMFilters.tsx`
- `frontend/src/pages/Marketing/CRM/components/CRMTable.tsx`
