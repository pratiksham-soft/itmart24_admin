# Set a Blog Job's Time and On/Off Switch

## Where to Open It

- Open `/marketing/blog-manager/jobs`.
- Create or edit a job.

## Active and Inactive

- **Active:** the scheduler may run the job at its saved time.
- **Inactive:** it is left out of scheduled runs.
- Run Once also requires Active.
- Change status in the form or use the row's switch.
- Turning a job off is not a cancel button for work already running.

## What Is Cron Schedule?

- It is a short way to write a time rule.
- The five parts are minute, hour, day of month, month, and day of week.
- `*` means any value for that part.

## Simple Examples

- `0 9 * * *`: every day at 9:00.
- `30 14 * * *`: every day at 14:30, or 2:30 in the afternoon.
- `0 9 * * 1`: every Monday at 9:00.
- Day of week uses 0 for Sunday through 6 for Saturday.

## Current Schedule Limits

- The scheduler only matches a single number or `*` in each part.
- Do not use ranges, comma lists, or steps such as `*/5`.
- The save check mainly checks for five parts. It does not guarantee the schedule will run.
- Time matching uses the backend server's local clock.
- It is not automatically the clock on your computer or India time.
- Ask the app maintainer which time zone the server uses.
- The server checks about every 30 seconds while it is running.
- Activation or a schedule change skips the current minute, so a just-activated job may wait for the next matching time.
- Missed times while the server was off are not shown as a catch-up schedule here.

## Code Used for This Guide

- `backend/src/services/blogJobScheduler.service.ts`
- `backend/src/services/blogManager.service.ts` — `validateCronExpression`
- `frontend/src/pages/Marketing/BlogManager/BlogJobs.tsx`
