# Romsay

We're building a mental wellness platform for young people in Cambodia to talk about how they feel, reflect on their day, and find local support in Khmer or English.

**Current status** — This repository contains the responsive English landing page, built with React and Vite. The page introduces the four features below. They're still in development.

## What we're building

- **AI wellness companion** — Talk through stress or everyday challenges in Khmer or English. The companion will ask follow-up questions, suggest ways to cope, and encourage people to seek human support if they may be in crisis.
- **Mood tracker and journal** — Log a daily mood, write about what happened, and revisit past entries to spot patterns over time.
- **Relaxation and self-care** — Follow a guided breathing exercise, pick a writing prompt, or set a study-break timer.
- **Professional support directory** — Find mental health professionals and organizations in Cambodia, explore available services, and see how to get in touch. We'll verify contact details before publishing them.

Romsay is for everyday wellness and self-reflection. It doesn't diagnose conditions or replace professional care or emergency services.

## Run locally

You'll need Node.js and npm.

```sh
git clone https://github.com/JabChay-Dev/Romsay.git
cd Romsay
npm ci
npm run dev
```

Open the local URL Vite prints in your terminal. The landing page runs without API keys or a backend.

## Build and preview

```sh
npm run build
npm run preview
```

Vite writes the static site to `dist/`. The preview server serves that build locally.

## Editing the landing page

- `src/App.jsx` defines the feature cards and assembles the page sections.
- `src/components/` contains the navigation, individual sections, and SVG illustrations.
- `src/styles.css` handles layout, responsive breakpoints, and reduced-motion styles.
