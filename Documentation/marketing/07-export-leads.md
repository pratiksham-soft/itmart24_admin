# Save Leads as a CSV File

## Where to Open It

- Open `/marketing/crm/leads`.
- Use **Export CSV** beside the filters.

## What This Does

- Downloads a table of matching leads.
- It includes all matching pages, not only the page you can see.

## How to Use It

1. Search or pick filters if you want only some leads.
2. Check the list.
3. Click **Export CSV**.
4. Wait for the download.
5. Open the file with a spreadsheet app.

## What Is in the File?

- Names, emails, phone numbers, and address.
- Company, job title, and website.
- Lead type, source, status, priority, and score.
- Estimated value, currency, owner number, and tags.
- Follow-up, activity, creation, and update times.
- Consent, unsubscribe, bounce, spam complaint, and Do Not Contact flags.

## Remember

- The name looks like `crm-leads-YYYY-MM-DD.csv`.
- The export is a selected set of columns. It is not a full database backup.
- For example, it does not include the full notes list or every campaign event.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/LeadsPage.tsx` — `handleExportCsv`
