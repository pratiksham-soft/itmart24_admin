# Choose the Blog AI Helper

## Where to Open It

- Menu: **Marketing > Settings**.
- Address: `/marketing/settings`.

## What This Does

- Chooses the AI service used by blog work.
- An AI provider is the outside service that helps make the content.
- This is different from CRM Settings.

## The Choices

- **OpenAI API:** use the existing OpenAI setup.
- **Groq + Replicate:** select the alternate provider setup.
- The Groq and Replicate password boxes appear when that choice is selected.

## How to Save

1. Open Marketing Settings.
2. Pick the provider.
3. For Groq + Replicate, enter `GROQ_API_KEY` and `REPLICATE_API_TOKEN` when needed.
4. Click **Save**.
5. Wait for “AI provider settings saved successfully.”

## What Are Keys?

- They are private login-like values for the outside services.
- Get the right values from the person managing those service accounts.
- The page shows only a partly hidden preview of saved keys.
- Leaving a saved key box blank keeps the existing value.
- After saving, the entry boxes clear.

## Current Limits

- OpenAI credentials are managed outside this form.
- The runtime can also read Groq and Replicate values from the server's environment.
- The page's saved-key preview does not report every environment-based value.
- Saving settings does not test a provider request.
- The current blog job flow uses supplied topic image URLs and does not generate new AI images, despite the broader provider description on this page.
- A fallback-to-OpenAI setting exists in backend configuration, but there is no fallback switch on this screen.

## Code Used for This Guide

- `frontend/src/pages/Marketing/Settings.tsx`
- `backend/src/services/aiProvider.service.ts`
- `backend/src/services/blogAutomation.service.ts`
