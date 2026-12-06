# Architecture of Curiosity — Experimental Homepage

This folder is an independent preview of Raffaele Pio De Luca's Data Science portfolio. The existing public homepage at the repository root is not modified.

## Preview

https://raffaelepiodeluca.github.io/architecture-preview/

## Files

- `index.html`: homepage, architectural navigation, 2D fallback, work index
- `atlas.js`: original interactive 3D structure built with Three.js, raycasting and drag controls
- `styles.css`: shared typography, layout, responsive rules and palette
- `about.html`: personal background
- `projects/automotive.html`: automotive market project — in development
- `projects/cinematch.html`: recommendation learning project — in development
- `projects/work-futures.html`: Gen Z research — in development

## Current colours

Midnight aubergine (background), warm ivory (text), copper (highlight), muted lavender and sea-glass teal (architectural objects).

## Updating

Keep project status and findings factual. When a project is completed, update its dedicated page, its home page row and the label in the 3D atlas. New 3D nodes need a corresponding page and a matching ID in `atlas.js`.

The site is static and needs no build process. Three.js is currently loaded from jsDelivr; a 2D HTML navigation is available for accessibility and as a fallback.

**Current public homepage:** https://raffaelepiodeluca.github.io/
