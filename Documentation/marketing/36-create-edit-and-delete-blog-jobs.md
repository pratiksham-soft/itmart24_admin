# Make a Blog Job

## Where to Open It

- Menu: **Marketing > Blog Manager > Jobs**.
- Address: `/marketing/blog-manager/jobs`.

## What This Does

- A blog job is a saved plan for making articles.
- It says what topics to write about, when to run, and which writing notes to use.

## Create a Job

1. Click **Create Job**.
2. Fill the job name.
3. Fill the **Cron Schedule**. Read the [schedule guide](37-schedule-and-activate-blog-jobs.md).
4. Choose one or more Blog Categories.
5. Add a new category name if the one you need is missing.
6. Set Blogs Count and add topics for each category.
7. Choose a template or write template notes.
8. Add Content Guidance and preferred source links if needed.
9. Choose Active or Inactive.
10. Decide whether Auto Publish to Shopify should be enabled.
11. Use the form's create button to save.

## Needed Details

- A job name.
- A schedule with five parts.
- At least one category.
- A Blogs Count greater than zero for each category.
- Valid links when source or image links are supplied.
- A category must match an available Shopify blog for generation to use it successfully.

## Edit or Delete

- Click **Edit** on a job, change the plan, and save it.
- Click **Delete**, then confirm, to remove the job.
- Use the status switch to turn future scheduled runs on or off.
- Read [Run Once](40-run-a-blog-job-once.md) before starting a manual run.

## Remember

- Saving a plan does not mean articles have already been made.
- Auto Publish can make future successful articles public.
- This guide describes the current code, not a check that any live job is working.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogJobs.tsx`
- `frontend/src/pages/Marketing/BlogManager/BlogJobFormModal.tsx`
- `backend/src/services/blogManager.service.ts`
