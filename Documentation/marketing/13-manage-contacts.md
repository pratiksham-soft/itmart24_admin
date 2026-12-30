# Keep People in Contacts

## Where to Open It

- Menu: **Marketing > CRM > Contacts**.
- Address: `/marketing/crm/contacts`.

## What This Does

- Contacts is a shared address book.
- Keep a person's name, ways to reach them, and company details together.

## Add a Contact

1. Click **Add Contact**.
2. Fill **First Name**. It is needed.
3. Add last name, email, phone, and alternate phone if known.
4. Add company name, job title, and department.
5. If linking a saved company, enter its number in **Company Id**.
6. Pick a contact type and lifecycle stage.
7. Add tags with commas between them.
8. Add a next follow-up date and notes if needed.
9. Click **Create Contact**.

## Types and Stages

- Type says who the person is: Vendor, Partner, Customer, Prospect, Affiliate, Support Contact, or Other.
- Lifecycle says how the relationship is growing, such as Lead, Opportunity, or Customer.

## Find, Edit, or Delete

- Search the list or filter by **Lifecycle**.
- The list shows company, job title, type, stage, and next follow-up.
- Click **Edit**, change the form, then **Update Contact**.
- Click **Delete** and confirm to remove the contact from the active list.

## Remember

- Company Id is a saved CRM record number, not the company's phone number.
- Writing a company name alone is different from linking a Company Id.
- The current campaign composer picks leads or lead segments; it has no contact-list audience picker.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/ContactsPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/ContactFormModal.tsx`
- `backend/src/services/crm.service.ts` — contact functions
