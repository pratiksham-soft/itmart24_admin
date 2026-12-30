# Start a Segment with a Quick Template

## Where to Open It

- Open `/marketing/crm/segments`.
- Create or edit a segment.
- Find **Quick Templates**.

## What This Does

- A template fills in starter rules for you.
- It is like starting a picture with the outline already drawn.
- Clicking a template replaces the current entity, rules, and result options.
- It does not send an email.

## The Eight Choices

- **Agency Outreach Ready:** leads with the agency-ready label that also pass campaign checks.
- **Safe Email Campaign Audience:** leads that are campaign ready and have a valid email format.
- **Agency Outreach Test Batch:** up to 50 recent, low-risk, campaign-ready leads with the `agency_outreach_ready` tag.
- **Gmail/Free Mailbox Leads:** campaign-ready leads using a free email service.
- **Support Email Leads:** campaign-ready leads whose selected address is a support mailbox.
- **Needs Email Review:** leads needing a closer look at their email.
- **Engaged Email Leads:** leads with a recorded open, click, or reply.
- **Do Not Email:** leads with unsubscribe, bounce, spam complaint, or Do Not Contact flags.

## How to Use One

1. Click a template.
2. Read the rules it filled in.
3. Give the segment a clear name.
4. Change rules or the limit if needed.
5. Click **Preview Segment**.
6. Save when the group is right.

## Remember

- “Safe” describes the app's checks, not a promise of delivery or consent.
- **Do Not Email** is useful for checking blocked records. It is not a send list.
- The 50-person test batch is a segment of real leads, not the separate Send Test Email tool.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/SegmentBuilder.tsx` — `segmentQuickTemplates`
