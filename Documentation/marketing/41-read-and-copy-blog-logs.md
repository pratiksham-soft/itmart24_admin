# Read and Copy Blog Job Logs

## Where to Open It

- Open `/marketing/blog-manager/jobs`.
- Click **View Logs** below the job list.

## What Is a Log?

- A log is a small note made while the app works.
- Together, the notes tell the story of a blog run.

## How to Read It

1. Click **View Logs**.
2. Wait for the log window.
3. Find the job name and run number.
4. Read the step, category, topic, and message.
5. Look for warning or error entries if the result was wrong.

## What You May See

- When the event happened.
- Job name and run number.
- The current step, such as topic selection or publishing.
- Information, warnings, or errors.
- Extra details called metadata.
- “No pending topics” when there was nothing ready to write.
- Provider limits, skipped topics, content checks, or publish failures.

## Copy the Logs

1. Wait for the list to load.
2. Click **Copy Logs**.
3. Paste them where the app maintainer can review them.
- Copy needs the browser's clipboard access.
- **Close** leaves the log window.

## Remember

- The Jobs page requests the latest 200 log entries across jobs.
- It is not automatically a full history for one job.
- Check the job and run numbers before joining entries into one story.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogJobs.tsx` — log window and copy handler
- `backend/src/routes/blogManager.routes.ts` — `/logs`
