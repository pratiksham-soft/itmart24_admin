# Make a Task to Remember a Job

## Where to Open It

- Menu: **Marketing > CRM > Tasks & Follow-ups**.
- Address: `/marketing/crm/tasks`.

## What This Does

- A task is a note that says, “Do this job.”
- A follow-up is a task to get back in touch with someone.

## Create a Task

1. Click **Create Task**.
2. Fill **Task Title**. It is needed.
3. Pick a type, such as Call, Email, Meeting, Demo, Proposal, or Follow-up.
4. Pick Low, Medium, High, or Urgent priority.
5. Pick Pending, In Progress, Completed, or Cancelled status.
6. Set **Due At** for when the work should be done.
7. Set **Reminder At** if you want to store a reminder time.
8. Pick Related Type and enter Related Id to link a saved lead, contact, company, or deal.
9. Add a description.
10. Click **Create Task** in the form.

## Find or Change a Task

- Search or filter by **Status** and **Priority**.
- The list shows type, status, priority, due time, and linked record number.
- Click **Edit**, change details, then **Update Task**.
- Click **Delete** and confirm to remove it from the active list.

## Remember

- A related ID is a saved record number.
- The form stores a reminder time, but this screen does not show a reminder-delivery setup.
- Do not assume it will send an email or pop-up at that time.
- Read [finish a task](18-complete-a-task.md) before clicking View.

## Code Used for This Guide

- `frontend/src/pages/Marketing/CRM/TasksPage.tsx`
- `frontend/src/pages/Marketing/CRM/components/TaskFormModal.tsx`
- `backend/src/services/crm.service.ts` — task functions
