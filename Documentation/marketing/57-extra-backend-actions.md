# Extra Actions without Marketing Buttons

## Why This Guide Exists

- Some backend actions exist even though the current menu screens have no matching button.
- A backend is the part of the app that does work behind the screen.
- These notes explain those extra actions so they are not mistaken for finished screen features.
- This guide does not run any of them.

## Run All Active Blog Jobs

- The backend has a run-active action.
- It runs active blog jobs and returns their run summaries.
- The current Jobs screen offers Run Once per job, not a Run All button.
- These runs can generate and auto-publish articles according to each job's settings.

## Delete a Blog Template

- The backend can delete a saved template.
- The normal job form lets you choose, create, and update templates.
- It has no Delete Template button.

## Publish Several Blogs

- The backend has a bulk-publish action for a list of blog record IDs.
- The current Blogs screen offers Publish on one row at a time.
- Bulk publishing works through the supplied IDs in order.
- A later failure can happen after earlier articles were already created.
- There is no automatic rollback of those already published articles.

## More Campaign Result Actions

- The backend can record complaints, unsubscribe requests, and Do Not Contact actions for recipients.
- The campaign row currently offers Replied and Bounced, plus Resend for eligible failures.
- Public tracking routes also handle open pictures, clicks, unsubscribe confirmation, and provider events.
- They support the campaign tracking feature; they are not separate menu pages.

## Other Stored Options

- Backend campaign types include more settings than the current composer exposes.
- Use the current screen guides for the controls a normal user can actually choose.
- An API field or a stored setting alone is not proof that a matching scheduled job or screen flow exists.

## Code Used for This Guide

- `backend/src/routes/blogManager.routes.ts`
- `backend/src/routes/crm.routes.ts`
- `backend/src/routes/crmPublicTracking.routes.ts`
- `backend/src/services/blogAutomation.service.ts`
- `backend/src/services/crmEmailCampaign.service.ts`
