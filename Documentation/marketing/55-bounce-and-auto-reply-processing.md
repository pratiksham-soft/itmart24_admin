# How Bounce and Auto-reply Labels Get Added

## Where You See the Results

- Lead safety badges at `/marketing/crm/leads`.
- Campaign cards and recipient rows at `/marketing/crm/email-campaigns`.

## What This Does

- A separate backend tool reads a saved mailbox for delivery notices and automatic answers.
- It tries to match each notice to a CRM lead and campaign recipient.
- It can save result labels, times, notes, and tracking events.
- This is a supporting tool, not a button in Marketing.

## The Different Results

- **Hard bounce:** a lasting delivery problem. It can set the lead's Bounced flag and block later campaign email.
- **Soft bounce:** a temporary problem. It records the type without always turning on the blocking Bounced flag.
- **Technical bounce:** a sending or setup problem. It is tracked separately.
- **Auto-reply:** an automatic answer, such as “I am away.” It is not the same as a person writing back.

## How the Maintainer Checks It

- The script has a **dry-run** mode to show planned CRM updates.
- Its **apply** mode performs the updates.
- It accepts account email, folder, and message-limit options.
- Its report shows scanned notices, matches, unmatched leads, planned updates, and previously processed notices.
- Already processed notices can be skipped to avoid repeating updates.

## Remember

- Opening Email Manager does not start this processor.
- The current source calls it from a separate script; no recurring inbox-processing schedule is set by this Marketing page.
- A deployment may run that script separately. These guides do not verify such a schedule.
- A dry run is not a promise that the entire script is free of setup writes; its entry point prepares database tables first.
- The manual Bounced button in a campaign is a different way to record a result.

## Code Used for This Guide

- `backend/src/services/crmBounceInbox.service.ts`
- `backend/src/scripts/processCrmBounceInbox.ts`
- `backend/src/services/crmEmailTracking.service.ts`
