# Pick Blog Topics, Pictures, and Reading Links

## Where to Open It

- Open `/marketing/blog-manager/jobs`.
- Create or edit a job.

## Set the Topics

1. Choose a category under **Blog Categories**.
2. Set **Blogs Count** for how many topics that category may use in one run.
3. Click **Add Topic**.
4. Write the topic.
5. Choose its status.
6. Add more topics as needed.
- Saved Topics chips let you add an existing pending topic to this job's category.
- **Remove** takes a topic out of the form. Save the job to keep the change.

## Topic Status

- **Pending:** waiting to be used.
- **Used:** already used.
- **Archived:** put aside.
- The job takes pending topics first, up to Blogs Count.
- A category without pending topics is skipped.
- If all categories have no pending topics, the job makes no new articles.
- Successful saved topics are marked Used.
- Duplicate checks and a per-run topic limit may skip more topics.

## Add Pictures

1. Find **Image URLs** under a topic.
2. Paste a direct picture link.
3. Use **Add Image URL** for more links.
4. Use **Remove** to take one out.
- Use an HTTP or HTTPS link ending in JPG, JPEG, PNG, or WEBP, optionally followed by URL parameters.
- The current job flow uses supplied topic images; it does not make new AI pictures.
- The first supplied image is used as the cover. Later images may go inside the article when the backend's inline-image setting allows it.
- Images can be processed or copied to Shopify during generation or publishing.

## Add Preferred Sources

- Put useful reading links in the preferred-source section.
- Add or remove link rows as needed.
- Use full `http://` or `https://` addresses.
- The job saves these as guidance for its content work.
- Save the job after making changes.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogJobFormModal.tsx`
- `backend/src/services/blogAutomation.service.ts` — topic selection and image preparation
