# Design Document

## Overview

The Combined Recommendation System is a small client-side web application that recommends content across five domains:

- videos
- music
- podcasts
- movies
- news

The project is intentionally lightweight. It uses plain HTML, CSS, and JavaScript so the recommendation flow is easy to inspect, demo, and explain.

## Goals

- Provide one shared recommendation flow for multiple content types.
- Let users express preferences with both structured inputs and a free-form prompt.
- Keep ranking logic transparent by showing why each item was selected.
- Support a generated recommendation plan without making the app dependent on a backend for local demos.

## Non-Goals

- Production-grade secret management in the browser.
- Real-time catalog ingestion from external providers.
- User accounts, persistence, or analytics.
- Complex machine learning infrastructure.

## User Experience

The app is organized into four main UI areas:

1. A hero section that explains the app.
2. A preference form where the user chooses mood, duration, content mix, topics, domains, and a natural-language request.
3. A summary panel that shows the current profile, date source, and recommendation engine status.
4. A recommendation results grid with ranked items and plain-language reasons.

This structure keeps the flow simple:

1. The user enters preferences.
2. The app computes recommendations immediately.
3. The user can optionally trigger generated analysis for more personalized ranking.

## Architecture

The application is fully client-side and split across a few files:

- `index.html`: page structure and script loading order
- `styles.css`: layout and visual styling
- `script.js`: data, state, scoring logic, rendering, and API requests
- `config.local.js`: ignored local config for browser-only API key usage
- `config.example.js`: tracked template showing the expected local config shape

There is no build step and no dependency installation requirement.

## Core Components

### 1. Static Catalog

The recommendation catalog is stored in `LOCAL_CATALOG` in `script.js`.

Each item includes:

- `id`
- `title`
- `domain`
- `sourceLabel`
- `topics`
- `mood`
- `duration`
- `style`
- `publishedAt`
- `description`
- `url`

This makes the catalog predictable and easy to debug during demos.

### 2. User Profile State

The active user preferences are stored in a mutable `state` object initialized from `defaultProfile`.

The state includes:

- name
- mood
- duration
- content mix
- selected topics
- selected domains
- free-form prompt

The runtime-only values such as recommendation status and current date are stored separately in `runtime`.

### 3. Local Recommendation Engine

The local scoring layer is the main deterministic ranking engine. It evaluates catalog items against the user profile using weighted factors.

Current weights:

- 40% topic similarity
- 20% preferred domain match
- 15% mood match
- 10% duration match
- 10% content mix match
- 5% freshness

The engine also records human-readable reasons so the results remain explainable.

### 4. Generated Recommendation Plan

When an API key is available, the app can call the OpenAI Responses API to produce a structured recommendation plan. The generated plan can include:

- preferred domains
- preferred topics
- keywords
- recommended item ids
- content mix focus
- summary text

This generated plan is not the final ranking by itself. Instead, it acts as an additional signal layered on top of local scoring.

### 5. Date Source

Freshness scoring depends on the current date. The app attempts to fetch the date from the World Time API and falls back to the browser date if the request fails.

This keeps the app functional even when the external date service is unavailable.

## Data Flow

The runtime flow is:

1. `index.html` loads `config.local.js` and then `script.js`.
2. `script.js` initializes the topic and domain chips, form state, and initial recommendations.
3. The app fetches the current date.
4. Form interactions update `state`.
5. `updateRecommendations()` re-scores the catalog and re-renders the results.
6. If the user clicks `Generate Recommendations`, the app requests a structured plan from OpenAI.
7. The local score and generated plan signals are combined into the final ranking.

## API Integration

The app reads the API key from:

```js
window.APP_CONFIG.OPENAI_API_KEY
```

This value is expected to come from `config.local.js`, which is ignored by Git.

If no key is present:

- the app skips generated analysis
- the local recommendation engine still works
- the UI shows a helpful status message instead of failing

## Security Notes

This project is safe to publish as a demo repository because:

- `config.local.js` is ignored by Git
- `config.example.js` contains only a placeholder value
- tracked source files do not contain a real API key

However, browser-side API usage is still not production-safe. In a real deployment:

- move OpenAI requests to a backend service
- keep secrets on the server
- validate and rate-limit requests
- consider authenticating users before allowing personalized generation

## Tradeoffs

### Why plain JavaScript?

Plain JavaScript keeps the recommendation logic visible in one place and avoids framework overhead for a small educational demo.

### Why keep a local catalog?

A local catalog makes the app deterministic and easier to present in a classroom or lab environment.

### Why combine local scoring with generated analysis?

Deterministic scoring gives transparency and control. Generated analysis adds flexibility for natural-language requests. Using both gives a better demo of hybrid recommendation logic.

## Limitations

- The catalog is static and small.
- There is no persistence between sessions.
- Browser-side API access is suitable only for demos.
- Freshness is approximate and depends on available date sources.
- Recommendation quality is constrained by the handcrafted catalog schema and weights.

## Future Improvements

- Move API requests to a backend.
- Store catalog data in JSON or a small database instead of inline JavaScript.
- Add filters for language, platform, or content age.
- Add A/B testing for recommendation weights.
- Save user sessions and feedback to improve recommendations over time.

