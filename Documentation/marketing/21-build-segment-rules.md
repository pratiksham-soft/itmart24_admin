# Build Segment Rules

## Where to Open It

- Open `/marketing/crm/segments`.
- Create or edit a segment.

## Make One Rule

1. Pick a field. This is the detail you want to check.
2. Pick an operator. This says how to check it.
3. Enter a value when the rule needs one.
4. Click **Add Condition** to add another rule.
5. Use the remove control to remove a rule.

## Operators in Plain Words

- **equals / not equals:** is the same / is different.
- **contains / not contains:** includes / does not include some words.
- **starts with / ends with:** checks the beginning / end.
- **is empty / is not empty:** has nothing / has something.
- **in / not in:** is / is not one of the values you list.
- **greater than / less than:** a bigger / smaller number.
- **between:** give two numbers or two dates.
- **before / after / on:** checks a date.
- **older than days / newer than days:** checks age using a day count.
- **is true / is false:** yes / no. No extra value is needed.
- **contains any / contains all:** has at least one / every listed tag.
- The box only offers operators that fit the selected field.

## Lead Fields You Can Check

- **Basic Lead Info:** ID, company name, contact name, primary email, phone, address, website, lead type, status, source, country, city, state, industry, category, sub category, and created or updated date.
- **Email Campaign Safety:** email domain and type; has email; valid format; free mailbox; company domain; support, info, contact, sales, hello, or marketing address; unsubscribe; bounce and bounce type; spam complaint; Do Not Contact; and consent status.
- **Email Engagement:** last campaign name or status; last sent, opened, clicked, or replied time; and counts for those events.
- **CRM Activity:** activity count, last activity time, type or outcome; task count; pending or overdue tasks; follow-up due; and open tasks.
- **Tags & Lifecycle:** tags, notes, owner, lifecycle stage, status, stage, and deal value.
- **Computed Campaign Readiness:** Campaign Ready, Agency Outreach Ready, Needs Email Review, Can Email, and Email Risk Level.

## Little Examples

- Country equals India: find leads whose country says India.
- Email Open Count greater than 0: find leads with a recorded open.
- Tags contains all `agency_outreach_ready, priority`: require both labels.
- Can Email is true: use the current email safety check.
- Use **all** if all these rules must work together.

## Remember

- Use comma-separated values where the box asks for a list.
- Empty or unfinished rules are left out when the form is saved.
- Non-lead segments have a smaller shared field picker; some choices may not fit every record type.
- Preview the chosen entity type and fix any unsupported-field message before saving.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/components/SegmentBuilder.tsx`
- `frontend/src/pages/Marketing/CRM/utils/crmHelpers.ts` — `serializeConditions`
- `backend/src/services/crm.service.ts` — segment condition checks
