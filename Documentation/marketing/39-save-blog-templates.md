# Save Writing Notes as a Blog Template

## Where to Open It

- Open `/marketing/blog-manager/jobs`.
- Create or edit a job.
- Find **Blog Template**.

## What This Does

- A template is a set of writing notes you can use again.
- Example: “Use short sections and explain hard words.”
- Content Guidance is an extra note saved with the job.

## Choose a Template

1. Open **Selected Template**.
2. Pick a saved template.
3. Read its name and notes.
- Leaving the job's template empty lets the app use a default template when one is available.

## Save or Update a Template

1. Fill **Template Name**. It is needed.
2. Write **Template Settings and Notes**.
3. Choose **Mark template as default** if this should be the shared starting choice.
4. Click **Save Template**.
5. Save the job too, so it keeps the intended template and job notes.

## Remember

- Save Template is a separate save from saving the job.
- Saving while an existing template is selected updates that template record.
- Renaming a selected template does not automatically create a separate copy.
- Updating a shared template can affect other jobs that use it.
- Job-specific template notes are also saved in the job settings.
- The normal job form has no Delete Template button, although the backend has a delete operation.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogJobFormModal.tsx`
- `frontend/src/pages/Marketing/BlogManager/BlogJobs.tsx` — template save handler
- `backend/src/services/blogManager.service.ts` — template functions
