# Deploying an Expo Web App

## Prerequisites

- A separate repository for your app (e.g. `recursivlabs/<app-name>`)
- A Recursiv project created via MCP

## Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "start": "npx expo start",
    "build": "npx expo export --platform web",
    "serve": "npx serve dist -l 3000 -s"
  }
}
```

The `build` command exports a static web bundle to `dist/`. The `serve` command runs it on port 3000 with single-page-app fallback (`-s`).

## Deploy via Recursiv MCP

1. Create a project:
   ```
   create_project with org_id: "YOUR_ORG_ID"
   ```

2. Deploy:
   ```
   deploy_project with project_id: "YOUR_PROJECT_ID"
   ```

The platform handles Coolify configuration. Always use port 3000.

## Environment Variables

Set these in your Coolify app or `.env`:

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_RECURSIV_API_URL` | API base URL (default: `https://api.recursiv.io/api/v1`) |
| `EXPO_PUBLIC_RECURSIV_API_KEY` | Project API key |
| `EXPO_PUBLIC_RECURSIV_ORG_ID` | Organization ID |
| `EXPO_PUBLIC_PROJECT_ID` | Project ID (for database features) |

## OG Image

1. Place your OG image in `public/og.png` (1200x630 recommended)
2. Update `public/index.html` — replace `{{OG_IMAGE_URL}}` with the full URL
3. Replace all `{{APP_NAME}}`, `{{APP_DESCRIPTION}}`, `{{APP_URL}}` placeholders

## Notes

- Do NOT use `output: 'standalone'` with Nixpacks
- Use `next.config.mjs` (not `.ts`) if mixing with Next.js tooling
- Always use port 3000
- The `.npmrc` with `legacy-peer-deps=true` is required for Expo dependency resolution
