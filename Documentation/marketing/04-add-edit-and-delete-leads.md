# Save a Lead

## Where to Open It

- Menu: **Marketing > CRM > Leads**.
- Address: `/marketing/crm/leads`.

## What This Does

- A lead is someone who may want to work with ITMart24.
- Save what you know now. Add more later.

## Add a Lead

1. Click **Add Lead**.
2. Enter a first name, last name, company name, or email. At least one is needed.
3. Add other details you know.
4. Pick the lead type, source, status, priority, and lifecycle stage.
5. Click **Create Lead**.

## What the Boxes Mean

- **Primary Email:** the main email used for campaign checks.
- **Additional Emails:** other addresses. Put commas between them.
- **Phone Number(s):** one or more numbers, with commas between them.
- **Company, Job Title, Website:** where the person works.
- **Country, City, State:** the person's place.
- **Address / Legacy Address:** a full address, including old imported address text.
- **Industry, Category, Sub Category:** what kind of work the business does.
- **Lead Score:** a number used to rate the lead.
- **Estimated Value, Currency:** a possible sale amount and its money type.
- **Tags:** short labels, with commas between them.
- **Next Follow-up:** when you plan to get back in touch.
- **Notes:** helpful reminders. Put each note on a new line.
- **Lead Type:** Vendor or Consumer.
- **Source:** where the lead came from.
- **Status / Lifecycle Stage:** how the relationship is moving along.
- **Priority:** Low, Medium, High, or Urgent.

## Edit or Delete

- Click **Edit**, change the boxes, and click **Update Lead**.
- Click **Delete** and confirm to remove the lead from the active list.
- Email addresses and website links must be in valid formats.
- Read [email safety](11-lead-blocking-and-email-safety.md) before changing safety boxes.

## Find a Lead

- Filter by lead type, status, source, priority, cleanup status, tags, or company name.
- The list also shows email safety, follow-up time, and bounce or auto-reply badges.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/LeadFormModal.tsx`
- `backend/src/services/crm.service.ts` — lead validation and save functions
