# Put a Blog on Shopify

## Where to Open It

- Open `/marketing/blog-manager/blogs`.
- Use **Publish** on a draft, generated, or publish_failed record.
- Or enable **Auto Publish to Shopify** in a blog job for future generated posts.

## Before Publishing

- Read the article.
- Check facts, links, pictures, and wording.
- The record needs a title, content, and saved Shopify Blog ID.
- The backend needs a working Shopify connection.
- Generated records normally receive the Shopify blog link during generation.
- A manually created record may lack that link; its editor does not offer a Shopify Blog ID box.

## Publish One Article

1. Click **Publish**.
2. Read the prompt naming the article.
3. Confirm if it should go live.
4. Wait for the result.
5. Check the record's status and Shopify article details.

## What Happens

- The app prepares links and cleans article HTML.
- It prepares picture links and may copy pictures to Shopify Files.
- It creates a Shopify article.
- It saves the Shopify article number, address details, published time, and Published status.
- If publishing fails, it records a publish error for review.

## Auto Publish

- It is off by default in a new job.
- When enabled, successful generated posts are sent to Shopify during the job run.
- Generation success and publish success are separate results.
- Read logs and the Blogs list if a generated post did not publish.

## Remember

- Saving a Published status in the editor is not this publish action.
- This implementation creates an article; it does not update an existing Shopify article by ID.
- Republishing the same content can therefore create another article.
- There is no unpublish button in this Marketing screen.

## Code Used for This Guide

- `frontend/src/pages/Marketing/BlogManager/Blogs.tsx` — `handlePublish`
- `backend/src/services/blogAutomation.service.ts` — `createShopifyArticle`
- `backend/src/services/shopifyBlog.service.ts` — article creation
