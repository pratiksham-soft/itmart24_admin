# Pick a Better Main Email for Saved Leads

## Where to Open It

- Open `/marketing/crm/leads`.
- Click **Import Leads**, then **Email Cleanup**.

## What This Does

- This tool works on leads already saved in CRM.
- It replaces the main email with a chosen best email.
- It adds cleanup labels and notes.
- It keeps the original email list.
- It does not add new leads.

## Prepare the File

- Use a `.csv` file, 5 MB or smaller.
- Add **Best Email** with one valid chosen address per row.
- Add **ID** when you know the saved lead's number.
- You can also supply **Company Name**, **Website**, and original email values to help find the lead.
- Optional details include **Best Email Type**, **Excluded Emails**, **Other Sendable Emails**, **Email Count In Original Row**, and **Cleaning Note**.
- If you include a **Send Status** column, fill it for every row you want to use.

## How It Finds the Lead

1. Try the lead ID.
2. Try the company name and website together.
3. Try an email already saved on a lead.

## How to Use It

1. Pick the cleaned file.
2. Click the cleanup preview button.
3. Check matched and unmatched rows.
4. Check the old email and new best email side by side.
5. Fix missing or wrong details in the file if needed.
6. Apply the cleanup when the preview is right.
7. Read updated, unmatched, skipped, and failed counts.

## Remember

- A row without a valid Best Email is skipped.
- An unmatched row does not make a new lead.
- This tool does not clear unsubscribe or other contact blocks.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/LeadImportModal.tsx`
- `backend/src/services/crm.service.ts` — `prepareLeadEmailCleanup`, `applyLeadEmailCleanup`
