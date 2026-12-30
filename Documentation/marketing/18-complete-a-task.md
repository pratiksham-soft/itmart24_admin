# Mark a Task as Finished

## Where to Open It

- Open `/marketing/crm/tasks`.

## A Button with a Surprising Name

- The row button says **View**.
- On this page, clicking it marks an unfinished task **Completed** right away.
- It does not open a read-only detail window.

## How to Finish a Task

1. Find the task.
2. Make sure the job is done.
3. Click **View**.
4. Wait for “Task marked as completed.”
5. Check that the status is Completed.

## Another Way

- Click **Edit**.
- Set **Status** to Completed.
- Click **Update Task**.

## If You Clicked by Mistake

- Open **Edit**.
- Put the status back to Pending or In Progress as needed.
- Save the change.
- Clicking View on an already completed task only shows an information message.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/TasksPage.tsx` — `onView`
- `backend/src/services/crm.service.ts` — `completeTask`
