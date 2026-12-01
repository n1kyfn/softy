# Repository Guidelines

## Project Structure & Module Organization

This frontend uses React, TypeScript, and Vite. `src/main.tsx` mounts the app defined in `src/app/app.tsx`. Keep app-wide setup under `src/app/`, with routing and route loaders in `router/` and providers in `providers/`. Put screen entry points in `src/pages/<route>/index.tsx`, following folders such as `login` and `not-found`. Store static assets such as `favicon.svg` in `public/`.

## Build, Test, and Development Commands

Run these commands from the frontend directory.

- `pnpm install` installs dependencies using `pnpm-lock.yaml`.
- `pnpm dev` starts the Vite development server on port 3000 by default.
- `pnpm lint` runs Oxlint with the rules in `.oxlintrc.json`.
- `pnpm build` runs the TypeScript build checks and writes the production bundle to `dist/`.
- `pnpm preview` serves the production bundle locally after a build.

## Coding Style & Naming Conventions

Use two-space indentation. Match the application source's double quotes and semicolons. Use PascalCase for React component names, camelCase for functions and variables, and kebab-case for multiword route folders. Use `.tsx` for files that contain JSX and `.ts` for other TypeScript modules.

## Testing Guidelines

Automated tests and coverage thresholds are currently unconfigured. Run `pnpm lint` and `pnpm build` before submitting changes. For user-facing changes, run `pnpm dev`, exercise the affected behavior in the browser, and record the verification steps in the pull request.

## Commits & Pull Requests

Git history is unavailable in this checkout. Use short, imperative commit subjects such as `Add login form`. In the pull request, summarize the change, describe how it was verified, link the related issue when available, and attach screenshots for visible UI changes.

## Local Configuration

Keep local settings in the ignored `.env` file. `src/vite-env.d.ts` declares `APP_API_URL` for the backend base URL. Vite exposes `APP_` variables to frontend code, so put only public settings under that prefix.
