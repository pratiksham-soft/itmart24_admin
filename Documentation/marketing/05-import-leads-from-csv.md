# Bring Leads In from a CSV File

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **Import Leads**, then **Lead Import**.

## What Is a CSV?

- A CSV is a simple table saved as a file.
- Each row can hold one lead.
- The first row names the columns.

## How to Import

1. Click **Download sample CSV**.
2. Fill a copy with your own lead details.
3. Save it as a `.csv` file, 5 MB or smaller.
4. Click **Choose CSV file** and pick it.
5. Pick how to handle an email that already exists.
6. Choose whether to create activity logs for the import.
7. Click **Preview Import**.
8. Read the counts, warnings, row errors, and sample rows.
9. Use the import button when the preview has rows to create or update.
10. Read the final created, updated, skipped, and failed counts.

## Duplicate Choices

- **Skip existing leads by email:** keep the saved lead as it is.
- **Update existing leads by email:** update the matching saved lead.
- **Allow duplicates:** allow another lead record.
- Preview first, especially when choosing Update or Allow duplicates.

## Email Cleanup Happens Too

- The importer chooses a best email for campaign use.
- It keeps original valid emails in the lead's email list.
- The preview shows removed duplicates, excluded bad addresses, and leads with no safe email.
- A selected email is not a promise that a real mailbox exists.

## Useful Columns

- Use the sample's names, such as `firstName`, `email`, `companyName`, `leadType`, `leadSource`, `leadStatus`, `tags`, and `notes`.
- The sample shows how to quote a box that contains several emails or phone numbers.
- Extra or invalid columns may be ignored or reported. Read the preview.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/LeadImportModal.tsx`
- `frontend/public/samples/crm-leads-sample.csv`
- `backend/src/services/crm.service.ts` — CSV import functions
