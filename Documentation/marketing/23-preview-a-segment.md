# Check Who Matches a Segment

## Where to Open It

- Open `/marketing/crm/segments`.
- Click **Preview Segment** in the form, or **View** on a saved segment.

## What This Does

- Shows who matches the rules now.
- Helps you check a group before using it.
- A preview does not send email.

## What to Read

- Matched records and sample rows.
- Applied limit and how many rows are shown.
- Campaign-ready and sendable counts.
- Agency-ready count.
- Blocked, missing email, and invalid email counts.
- Unsubscribed, bounced, spam complaint, and Do Not Contact counts.
- Free-mailbox and support-email counts.
- Email type and risk summaries shown by the preview.

## Check in Small Steps

1. Read the total count.
2. Check the sample names and companies.
3. Look for blocked or missing-email records.
4. Change the rules if the group is wrong.
5. Preview again after changing rules.
6. Save the rules when you are happy.

## Remember

- Sample rows are only a small look at the group.
- Some safety cards are designed for leads and are less useful for other entity types.
- For non-lead groups, these safety cards are currently filled with zeros rather than real lead-safety measurements.
- A non-lead preview inside the form returns up to 20 rows; its count is that sample count, not a full total.
- Non-lead previews do not fully apply the lead segment's limit, sort, and random-order behavior.
- A saved non-lead preview may use the older recipient-based lookup, so it can differ from the form preview.
- A matched lead may still be blocked from a campaign.
- Campaign selection runs its own audience and safety checks.
- Changing CRM data later can change this group's members.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/SegmentsPage.tsx`
- `backend/src/services/crm.service.ts` — `previewSegment`, `previewSegmentDefinition`
