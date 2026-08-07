<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/32f17b8d-caa6-403e-ad17-a905f9350761

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Build Structure

- `npm run build` - Builds the client with Vite and bundles the server with esbuild
  - Client output: `dist/` directory
  - Server output: `dist/server.cjs`
- `npm run preview` - Preview the production build locally
- `npm run lint` - Type check with TypeScript
- `npm run clean` - Remove build artifacts

### Production Deployment

1. Run `npm run build`
2. Run `npm start` to start the production server
3. The app will be available on the configured port (default: 5173)

### Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Backend**: Express.js, Node.js
- **Database**: MySQL (via mysql2)
- **AI**: Google Gemini API
- **Agents**: Multi-agent pipeline for risk scoring, counterfeit detection, and review moderation

