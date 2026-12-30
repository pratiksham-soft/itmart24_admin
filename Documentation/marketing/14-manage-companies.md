# Keep Business Details in Companies

## Where to Open It

- Menu: **Marketing > CRM > Companies**.
- Address: `/marketing/crm/companies`.

## What This Does

- Keeps one place for a business's details.
- People and deals can be linked to a saved company.

## Add a Company

1. Click **Add Company**.
2. Fill **Company Name**. It is needed.
3. Add website, industry, country, and city.
4. Add email and phone.
5. Add LinkedIn, Twitter, or Facebook links if known.
6. Choose company size and status.
7. Add tags with commas between them.
8. Write a short description.
9. Click **Create Company**.

## Status Means

- **Prospect:** a business we may work with.
- **Active Vendor:** a vendor we are working with.
- **Partner:** a business working alongside us.
- **Customer:** a business that buys from us.
- **Inactive:** not active now.
- **Blacklisted:** marked as a business to avoid.
- A company label alone is not the same as a lead's email contact block.

## Find, Edit, or Delete

- Search or filter by **Status**.
- The list shows website, industry, size, place, and status.
- Click **Edit**, change details, then **Update Company**.
- Click **Delete** and confirm to remove it from the active company list.
- Use full valid website and social links, such as `https://example.com`.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/CompaniesPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/CompanyFormModal.tsx`
- `backend/src/services/crm.service.ts` — company functions
