# Find and Read Saved Blogs

## Where to Open It

- Menu: **Marketing > Blog Manager > Blogs**.
- Address: `/marketing/blog-manager/blogs`.

## What This Does

- Shows saved articles, including generated work and manually added records.
- Lets you read an article before editing or publishing it.

## Find a Blog

1. Open Blogs.
2. Choose a category if needed.
3. Set start and end dates if needed.
4. Read title, category, status, template name, and creation date.
5. Click **View** on an article.

## What View Shows

- Category, status, topic, and template.
- Cover image address and published time.
- Excerpt: a short opening summary.
- The saved article content.
- Saved errors and tags when present.
- Shopify article number when present.
- Slug: the short address name.
- Meta title and meta description when present: search-page summary details.
- **Edit Blog** opens the editor.

## Status Words

- **draft:** saved draft.
- **generated:** made and saved by the blog job.
- **published:** the record says published.
- **failed:** a failure status saved on the record.
- **publish_failed:** a Shopify publish attempt failed.

## Remember

- The category choices are built from the currently loaded blogs. A narrow filter can reduce the choices shown.
- A status label alone does not verify the article is live. Check the actual publish result.
- The list shows publish errors beside the status when available.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/Blogs.tsx`
- `frontend/src/pages/Marketing/BlogManager/BlogPostViewModal.tsx`
- `backend/src/services/blogManager.service.ts` — blog readers
