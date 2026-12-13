# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 1. Project Overview

Marketing/catalogue site for Feempipo (African movies, series, documentaries, comedy) at https://feempipo.com.

**Technology:**

- Next.js 16 App Router
- React 19
- JavaScript (no TypeScript)
- Tailwind CSS v4
- Netlify deployment via `@netlify/plugin-nextjs`

## 2. Commands

```bash
npm run dev            # Development server
npm run build          # Production build (Webpack, not Turbopack)
npm start              # Production server
npm run optimize:hero  # Optimise hero video (requires ffmpeg)
```

There is no lint script or working test setup.

## 3. Project Structure

The live application is located in:

- `src/app/` - Pages, layouts, components and API routes.
- `src/lib/` - Shared utilities and server-side logic.
- `src/data/` - Static content and fallback data.
- `src/logos/` and `src/images/` - Project assets.
- `public/` - Public assets.

Legacy Create React App files in the root of `src/` are not part of the live application. Do not modify or delete them unless explicitly instructed.

## 4. Architecture

### Routes and Pages

- Routes live in `src/app/<route>/page.js`.
- Reuse existing shared components.
- Use `buildPageMetadata()` from `src/lib/seo.js` for page metadata.
- Add new public routes to `sitemap.js`.
- Preserve existing SEO and structured data.

### Styling

- Use Tailwind CSS v4.
- Use existing brand colour tokens from `src/app/globals.css`.
- Avoid introducing raw hex colours when an existing theme token is available.
- Maintain consistent typography, spacing and responsive behaviour.
- Follow existing component styling patterns.

### Content

- `src/data/media.js` contains static media lists and YouTube helpers.
- `src/lib/youtube.js` handles YouTube Data API requests.
- `src/lib/feempipoTrendingRss.js` handles trending series.
- Preserve static fallbacks whenever external APIs fail.

### Caching

- Follow existing caching patterns in `src/lib/youtubeCache.js`.
- Preserve existing cache tags and revalidation periods.
- Keep the home page `revalidate` value synchronised with `HOME_PAGE_REVALIDATE_SECONDS`.
- Update cache invalidation paths and tags when adding new cached content.

### API Routes

- API routes live in `src/app/api/`.
- Preserve authentication, rate limiting and validation.
- Never expose server-side API keys to the browser.
- Maintain existing error-handling and response structures unless a change is required.

## 5. Development Rules

### Before Making Changes

1. Inspect the relevant files before editing.
2. Understand how the existing functionality works.
3. Identify components or utilities that can be reused.
4. Explain the proposed changes briefly.
5. Ask for approval before major architectural changes.

### While Coding

- Make minimal, targeted changes.
- Preserve all existing functionality.
- Do not rewrite working code unnecessarily.
- Do not create duplicate components or utilities.
- Follow existing naming conventions and folder structures.
- Keep components reusable where appropriate.
- Avoid unnecessary dependencies.
- Do not introduce TypeScript into this project.
- Do not modify unrelated files.
- Maintain mobile, tablet and desktop responsiveness.
- Keep accessibility in mind.

### Backend and Security

- Keep secrets and API keys server-side.
- Never commit `.env` files or credentials.
- Validate user input on the server.
- Preserve existing spam protection and rate limiting.
- Handle API failures gracefully.
- Never expose sensitive backend information.

### Performance

- Use Next.js Image for optimised images where appropriate.
- Preserve existing image quality restrictions.
- Avoid unnecessary client-side JavaScript.
- Avoid unnecessary API requests.
- Preserve caching and lazy-loading behaviour.
- Do not overwrite existing public assets in place when immutable caching applies. Rename updated assets.

## 6. Environment Variables

Server-only variables:

- `YOUTUBE_API_KEY`
- `REVALIDATE_SECRET`
- `RESEND_API_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Never prefix these variables with `NEXT_PUBLIC_`.

Never display, expose or commit actual secret values.

## 7. Testing and Verification

After making changes:

1. Run `npm run build` where practical.
2. Check for errors introduced by the changes.
3. Verify affected pages and API routes.
4. Check responsive layouts where UI changes are made.
5. Confirm existing functionality has not been broken.

Do not claim something has been tested if it has not been tested.

## 8. Git Rules

- Do not commit or push changes without explicit permission.
- Do not switch branches without permission.
- Do not overwrite or discard existing user changes.
- Keep changes focused on the requested task.
- Explain important changes before committing.

## 9. Communication Rules

- Keep explanations short and straightforward.
- Use simple language.
- Give exact file names and locations.
- Avoid unnecessary technical explanations.
- Explain unfamiliar concepts using simple examples.
- Tell me when a decision has important consequences.
- Ask questions when requirements are unclear rather than making risky assumptions.

## 10. After Every Task

Provide a short summary containing:

1. What was changed.
2. Which files were modified.
3. What existing functionality was preserved.
4. Whether the build or relevant checks passed.
5. Anything I need to do manually.

**Golden Rule:** Understand first, plan briefly, make minimal changes, preserve existing functionality and verify the result.
