# Run a Blog Job Now

## Where to Open It

- Open `/marketing/blog-manager/jobs`.
- Find **Run Once** on the job's row.

## Before You Start

- Save your latest job changes.
- Make the job Active.
- Add pending topics.
- Check that the category matches a Shopify blog.
- Check the selected AI provider is set up.
- Check Auto Publish, because an enabled job can publish real articles.

## How to Run It

1. Click **Run Once**.
2. Wait while the button says **Running...**.
3. Read the result summary.
4. Open Blogs to review saved articles.
5. Open View Logs if something failed or was skipped.

## What the Job Does

- Picks pending topics, up to each category's Blogs Count and the overall run limit.
- Checks whether a topic was already generated.
- Uses the selected AI provider and available source, product, collection, and writing context.
- Checks generated content before saving approved results.
- Adds supplied topic images and saves the article.
- Marks successfully saved topics Used.
- Publishes successful articles only if Auto Publish is enabled.

## Results Made Easy

- **Processed:** topics the run handled.
- **Success:** articles successfully generated and saved.
- **Failure:** topic work that failed.
- Some skipped or provider-limit details appear in logs.
- A successful generation is separate from successful Shopify publishing.

## If It Does Nothing or Fails

- Inactive: activate the job first.
- No pending topics: add topics and save.
- Previous run still running: wait for it to finish.
- Provider limit, missing setup, category mismatch, or quality check: read logs for the exact reason.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogJobs.tsx` — `handleRunOnce`
- `backend/src/routes/blogManager.routes.ts` — run-once route
- `backend/src/services/blogAutomation.service.ts` — `runBlogJob`
