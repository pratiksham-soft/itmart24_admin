# Download a Campaign Result File

## Where to Open It

- Open `/marketing/crm/email-campaigns`.
- Click **View** on a campaign.
- Find the export menu above recipient results.

## What This Does

- Makes a file with recipient delivery and tracking details.
- It gathers recipient, event, and click pages for the selected campaign.
- It is not limited to the recipient page visible on screen.

## How to Use It

1. Open the export menu.
2. Choose **Export CSV** or **Export XLSX**.
3. Wait for the download and success message.
4. Open the file in a spreadsheet app.

## Which File Should I Pick?

- **CSV:** a simple table that many apps can read.
- **XLSX:** an Excel-style workbook file.
- Both use the campaign report rows built from saved data.
- The filename includes the campaign name and date.

## Remember

- A campaign with no recipient details has nothing to export.
- Results reflect what was saved when the export ran.
- A running campaign can get more results later. Download again after it finishes if needed.
- Open and click details have the same limits as the on-screen tracking counts.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/EmailCampaignsPage.tsx` — `handleExportRecipients`
- `frontend/src/pages/Marketing/CRM/services/crmApi.ts` — recipient, event, and click readers
