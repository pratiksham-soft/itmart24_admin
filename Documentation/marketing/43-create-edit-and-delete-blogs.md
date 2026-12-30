# Write or Change a Saved Blog

## Where to Open It

- Open `/marketing/blog-manager/blogs`.
- Click **Create Blog**, **Edit**, or **View > Edit Blog**.

## Create a Blog Record

1. Fill **Blog Title**.
2. Fill **Category**.
3. Choose a status.
4. Pick a Source Job and Template if needed.
5. Add a Cover Image URL if needed.
6. Write or paste the Content.
7. Click **Create Blog**.
- Title and category are required.
- Content is saved as the article's content and HTML content.
- HTML means text with page-formatting tags.

## Edit a Blog

1. Click **Edit** on the article.
2. Change the title, category, status, source job, template, image URL, or content.
3. Click **Update Blog**.
4. Use View to read the saved result.

## Delete a Blog Record

1. Click **Delete** on the correct article.
2. Confirm “Delete this blog record?”
3. Wait for the success message.
- This removes the local saved blog record.
- It does not call Shopify to delete an already published article.

## Current Limits

- Picking **Published** in the Status box only changes the saved record.
- It does not call the Shopify publish action.
- Editing a local published record does not update the live Shopify article.
- The form has no Shopify Blog ID box. Linking a Source Job does not by itself fill that ID for a manual record.
- The form does not directly edit all generated details, such as excerpt, tags, slug, and meta description.
- The current save path can clear those omitted generated fields. Keep a copy of important generated details before editing, and check the record afterward.
- Read the [publishing guide](44-publish-blogs-to-shopify.md) before making an article public.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/BlogPostFormModal.tsx`
- `frontend/src/pages/Marketing/BlogManager/Blogs.tsx`
- `backend/src/services/blogManager.service.ts` — blog create, update, and delete functions
