# Combined Recommendation System

This is a small, dependency-free web app that demonstrates a generalized recommendation platform across:

- videos
- music
- podcasts
- movies
- news

## Why this version is easy to debug

- All recommendation data and personalization logic live in `script.js`
- The scoring logic is in one function: `scoreItemWithModel()`
- The UI is plain HTML, CSS, and JavaScript with no framework setup
- No installation is required

## How recommendations work

The app supports two layers of ranking:

1. A local weighted recommendation model:
- 40% topic similarity
- 20% preferred domain match
- 15% mood match
- 10% duration match
- 10% content mix match
- 5% freshness based on the current date

2. An optional generated recommendation plan:
- the app sends the user profile and free-form prompt to the API
- the API returns structured JSON with preferred domains, topics, keywords, and recommended item ids
- the app combines that plan with the local score to produce the final top results

The current date is fetched in the browser from the World Time API. If the API is unavailable, the app falls back to the browser date and keeps working.

The app then sorts by score and displays the top matches along with human-readable reasons.

## Setup

1. Copy `config.example.js` to `config.local.js`.
2. Put your real key in `config.local.js`.
3. Add a natural-language request in `Describe What You Want`.
4. Click `Generate Recommendations`.
5. The app will generate a structured recommendation plan and show the top ranked results.

`config.local.js` is ignored by Git, so your local API key will not be pushed to GitHub.

For this demo, the API is called directly from the browser. That is convenient for debugging, but it is not appropriate for production. In a real application, move the API call to a backend service and keep the API key server-side.

## Run locally

Open `index.html` directly in a browser, or start a simple static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Files

- `index.html` contains the UI layout
- `styles.css` contains the styling
- `script.js` contains the local catalog, API date fetch, recommendation request, state, and recommendation engine
- `config.example.js` shows the expected local config structure
- `DESIGN.md` describes the system design and architecture