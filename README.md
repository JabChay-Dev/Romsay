# 🌸 Romsay | Mental Wellness for Cambodian Youth

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)

*A gentler space for your mind.*

We're building Romsay so young people in Cambodia can talk through a difficult day, understand their moods, and find support in Khmer or English.

This repository currently contains the **English landing page**. We built it with React and Vite, using custom CSS illustrations, a collapsible mobile menu, and styles that respect reduced-motion preferences.

## ✨ What We're Building

The landing page introduces four features we're working on.

| Feature | What you'll be able to do |
| --- | --- |
| 💬 **AI Wellness Companion** | Talk about stress in Khmer or English. The companion will ask follow-up questions, suggest ways to cope, and encourage you to reach out to a person if you may be in crisis. |
| 📔 **Mood Tracker & Journal** | Log how you feel, write about your day, and look back through past entries to spot patterns. |
| 🌿 **Relaxation & Self-Care** | Follow a guided breathing exercise, try a writing prompt, or set a timer for a study break. |
| 🤝 **Professional Support** | Find mental health professionals and organizations in Cambodia, explore their services, and see how to contact them. |

> [!NOTE]
> Romsay supports everyday wellness and self-reflection. It doesn't diagnose conditions or replace professional care or emergency services. We'll verify support contacts before publishing them.

## 🚀 Getting Started

You'll need Git, Node.js, and npm. The landing page runs without API keys or a backend.

1. Clone the repository.

   ```bash
   git clone https://github.com/JabChay-Dev/Romsay.git
   cd Romsay
   ```

2. Install dependencies and start the development server.

   ```bash
   npm ci
   npm run dev
   ```

3. Open [localhost:5173](http://localhost:5173/) or the URL Vite prints in your terminal.

## 📁 Project Structure

```text
Romsay/
├── public/           # Shared flower SVG and social preview image
├── src/
│   ├── components/   # Brand, navigation, footer, cards, and illustrations
│   ├── sections/     # Landing page sections
│   ├── styles/       # Base rules, navigation, hero, sections, footer, and breakpoints
│   ├── App.jsx       # Page layout and section order
│   └── main.jsx      # React entry point and stylesheet order
├── index.html        # Metadata, fonts, and React root
├── package.json      # Dependencies and npm scripts
├── package-lock.json
└── vite.config.js    # Vite configuration
```

Edit the feature descriptions in [Features.jsx](./src/sections/Features.jsx) and the card layout in [FeatureCard.jsx](./src/components/FeatureCard.jsx). The artwork lives in [Illustrations.jsx](./src/components/Illustrations.jsx).

## 🛠️ Production Build

```bash
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Open the preview URL in your terminal to check the production build locally.
