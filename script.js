const TOPICS = [
  "technology",
  "science",
  "business",
  "design",
  "health",
  "storytelling",
  "productivity",
  "culture",
];

const DOMAINS = ["video", "music", "podcast", "movie", "news"];
const OPENAI_MODEL = "gpt-5";
const OPENAI_API_KEY = window.APP_CONFIG?.OPENAI_API_KEY?.trim() || "";



const LOCAL_CATALOG = [
  {
    id: 1,
    title: "AI in Daily Life",
    domain: "video",
    sourceLabel: "Sample",
    topics: ["technology", "productivity"],
    mood: "curious",
    duration: "short",
    style: "learning",
    publishedAt: "2026-03-20",
    description: "A short explainer on practical AI tools people use every day.",
    url: "#",
  },
  {
    id: 2,
    title: "Deep Focus Instrumentals",
    domain: "music",
    sourceLabel: "Sample",
    topics: ["productivity", "design"],
    mood: "focused",
    duration: "medium",
    style: "entertainment",
    publishedAt: "2026-03-10",
    description: "Calm instrumental music for coding, studying, or quiet work.",
    url: "#",
  },
  {
    id: 3,
    title: "Startup Stories Weekly",
    domain: "podcast",
    sourceLabel: "Sample",
    topics: ["business", "storytelling"],
    mood: "curious",
    duration: "long",
    style: "learning",
    publishedAt: "2026-02-28",
    description: "Founder interviews about wins, mistakes, and growth.",
    url: "#",
  },
  {
    id: 4,
    title: "The Social Network",
    domain: "movie",
    sourceLabel: "Sample",
    topics: ["technology", "business", "storytelling"],
    mood: "energetic",
    duration: "long",
    style: "entertainment",
    publishedAt: "2025-11-14",
    description: "A fast-paced drama about ambition, platforms, and digital culture.",
    url: "#",
  },
  {
    id: 5,
    title: "Morning World Brief",
    domain: "news",
    sourceLabel: "Sample",
    topics: ["business", "culture"],
    mood: "focused",
    duration: "short",
    style: "learning",
    publishedAt: "2026-03-31",
    description: "A quick update covering global events, markets, and trends.",
    url: "#",
  },
  {
    id: 6,
    title: "Design Better Interfaces",
    domain: "video",
    sourceLabel: "Sample",
    topics: ["design", "technology"],
    mood: "focused",
    duration: "medium",
    style: "learning",
    publishedAt: "2026-03-05",
    description: "A breakdown of user interface principles with examples.",
    url: "#",
  },
  {
    id: 7,
    title: "Wellness Reset",
    domain: "podcast",
    sourceLabel: "Sample",
    topics: ["health", "productivity"],
    mood: "relaxed",
    duration: "medium",
    style: "learning",
    publishedAt: "2026-02-18",
    description: "Practical advice for sleep, stress, and healthier routines.",
    url: "#",
  },
  {
    id: 8,
    title: "Indie Discovery Mix",
    domain: "music",
    sourceLabel: "Sample",
    topics: ["culture", "storytelling"],
    mood: "relaxed",
    duration: "short",
    style: "entertainment",
    publishedAt: "2026-03-24",
    description: "A handpicked set of new indie tracks with warm, easy energy.",
    url: "#",
  },
  {
    id: 9,
    title: "Hidden Figures",
    domain: "movie",
    sourceLabel: "Sample",
    topics: ["science", "storytelling", "culture"],
    mood: "relaxed",
    duration: "long",
    style: "entertainment",
    publishedAt: "2025-08-09",
    description: "An uplifting story of brilliance, persistence, and space history.",
    url: "#",
  },
  {
    id: 10,
    title: "Science Now",
    domain: "news",
    sourceLabel: "Sample",
    topics: ["science", "health", "technology"],
    mood: "curious",
    duration: "short",
    style: "learning",
    publishedAt: "2026-04-01",
    description: "Short science updates covering research and breakthroughs.",
    url: "#",
  },
  {
    id: 11,
    title: "Creative Momentum",
    domain: "podcast",
    sourceLabel: "Sample",
    topics: ["design", "storytelling", "productivity"],
    mood: "energetic",
    duration: "medium",
    style: "learning",
    publishedAt: "2026-03-12",
    description: "Conversations on staying creative and shipping meaningful work.",
    url: "#",
  },
  {
    id: 12,
    title: "Coding Synthwave",
    domain: "music",
    sourceLabel: "Sample",
    topics: ["technology", "productivity"],
    mood: "energetic",
    duration: "medium",
    style: "entertainment",
    publishedAt: "2026-03-16",
    description: "A bright electronic playlist that keeps energy steady while working.",
    url: "#",
  },
];

const defaultProfile = {
  userName: "Alex",
  mood: "focused",
  duration: "medium",
  contentMix: "balanced",
  topics: ["technology", "science", "productivity"],
  domains: ["video", "podcast", "news"],
  userPrompt: "",
};

const state = cloneProfile(defaultProfile);
const runtime = {
  currentDate: null,
  dateSource: "Loading live date...",
  engineStatus: "Using the built-in recommendation model.",
  recommendationPlan: null,
};

const form = document.getElementById("preferencesForm");
const topicFilters = document.getElementById("topicFilters");
const domainFilters = document.getElementById("domainFilters");
const recommendationsContainer = document.getElementById("recommendations");
const profileTitle = document.getElementById("profileTitle");
const profileSummary = document.getElementById("profileSummary");
const resultsCount = document.getElementById("resultsCount");
const resetButton = document.getElementById("resetButton");
const dateStatus = document.getElementById("dateStatus");
const engineStatus = document.getElementById("engineStatus");
const analyzeButton = document.getElementById("analyzeButton");

initialize();

function initialize() {
  renderSelectableChips(topicFilters, TOPICS, state.topics, "topics");
  renderSelectableChips(domainFilters, DOMAINS, state.domains, "domains");
  syncFormFields();
  attachEventListeners();
  updateRecommendations();
  fetchCurrentDateFromApi();
}

function renderSelectableChips(container, items, selectedItems, key) {
  container.innerHTML = "";

  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chip ${selectedItems.includes(item) ? "active" : ""}`;
    button.textContent = capitalize(item);
    button.dataset.value = item;
    button.dataset.key = key;
    container.appendChild(button);
  });
}

function attachEventListeners() {
  form.addEventListener("input", (event) => {
    const { name, value } = event.target;
    if (name in state) {
      state[name] = value;
      runtime.recommendationPlan = null;
      runtime.engineStatus =
        "Preferences changed. Generate recommendations again to refresh the ranking plan.";
      updateRecommendations();
    }
  });

  topicFilters.addEventListener("click", handleChipToggle);
  domainFilters.addEventListener("click", handleChipToggle);
  resetButton.addEventListener("click", resetProfile);
  analyzeButton.addEventListener("click", generateRecommendationPlan);
}

function handleChipToggle(event) {
  const button = event.target.closest(".chip");
  if (!button) {
    return;
  }

  const key = button.dataset.key;
  const value = button.dataset.value;
  const values = state[key];

  if (values.includes(value)) {
    state[key] = values.filter((item) => item !== value);
  } else {
    state[key] = [...values, value];
  }

  runtime.recommendationPlan = null;
  runtime.engineStatus =
    "Preferences changed. Generate recommendations again to refresh the ranking plan.";
  renderSelectableChips(topicFilters, TOPICS, state.topics, "topics");
  renderSelectableChips(domainFilters, DOMAINS, state.domains, "domains");
  updateRecommendations();
}

function syncFormFields() {
  document.getElementById("userName").value = state.userName;
  document.getElementById("mood").value = state.mood;
  document.getElementById("duration").value = state.duration;
  document.getElementById("contentMix").value = state.contentMix;
  document.getElementById("userPrompt").value = state.userPrompt;
}

function resetProfile() {
  Object.assign(state, cloneProfile(defaultProfile));
  runtime.recommendationPlan = null;
  runtime.engineStatus = "Using the built-in recommendation model.";
  renderSelectableChips(topicFilters, TOPICS, state.topics, "topics");
  renderSelectableChips(domainFilters, DOMAINS, state.domains, "domains");
  syncFormFields();
  updateRecommendations();
}

function updateRecommendations() {
  const scoredRecommendations = LOCAL_CATALOG.map((item) =>
    scoreItemWithModel(item, state, runtime.currentDate, runtime.recommendationPlan),
  )
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 8);

  profileTitle.textContent = `Recommendations for ${state.userName || "You"}`;
  profileSummary.textContent = buildProfileSummary(
    state,
    scoredRecommendations,
    runtime.recommendationPlan,
  );
  resultsCount.textContent = scoredRecommendations.length;
  dateStatus.textContent = runtime.dateSource;
  engineStatus.textContent = runtime.engineStatus;

  if (scoredRecommendations.length === 0) {
    recommendationsContainer.innerHTML = `
      <div class="empty-state">
        No items matched the current filters. Try adding more topics or domains.
      </div>
    `;
    return;
  }

  recommendationsContainer.innerHTML = scoredRecommendations
    .map(
      (item) => `
        <article class="card">
          <div class="card-top">
            <span class="domain-pill">${capitalize(item.domain)} • ${item.sourceLabel}</span>
            <span class="score-pill">Score ${item.score}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <p class="meta">Mood: ${capitalize(item.mood)} | Duration: ${readableDuration(item.duration)} | Published: ${item.publishedAt}</p>
          <div class="tag-row">
            ${item.topics.map((topic) => `<span class="tag">${capitalize(topic)}</span>`).join("")}
          </div>
          <ul class="reason-list">
            ${item.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}
          </ul>
        </article>
      `,
    )
    .join("");
}

function scoreItemWithModel(item, profile, currentDate, recommendationPlan) {
  const baseReasons = [];
  const topicSimilarity = calculateTopicSimilarity(item.topics, profile.topics);
  const domainPreference = profile.domains.includes(item.domain) ? 1 : 0;
  const moodMatch = item.mood === profile.mood ? 1 : 0;
  const durationMatch = item.duration === profile.duration ? 1 : 0;
  const mixMatch =
    profile.contentMix === "balanced" ? 0.5 : Number(profile.contentMix === item.style);
  const freshnessScore = calculateFreshnessScore(item, currentDate);

  const baseWeightedScore =
    topicSimilarity * 0.4 +
    domainPreference * 0.2 +
    moodMatch * 0.15 +
    durationMatch * 0.1 +
    mixMatch * 0.1 +
    freshnessScore * 0.05;

  const baseScore = Math.round(baseWeightedScore * 100);
  const aiResult = scoreWithRecommendationPlan(item, recommendationPlan);
  const finalScore = recommendationPlan
    ? Math.round(baseScore * 0.55 + aiResult.score * 0.45)
    : baseScore;

  const overlappingTopics = item.topics.filter((topic) => profile.topics.includes(topic));

  if (overlappingTopics.length > 0) {
    baseReasons.push(`Matches your chosen topics: ${overlappingTopics.join(", ")}.`);
  }

  if (domainPreference) {
    baseReasons.push(`Matches your preferred ${item.domain} domain.`);
  }

  if (moodMatch) {
    baseReasons.push(`Fits your current ${profile.mood} mood.`);
  }

  if (durationMatch) {
    baseReasons.push(`Matches your ${readableDuration(profile.duration)} time window.`);
  }

  if (profile.contentMix === item.style) {
    baseReasons.push(`Aligns with your ${profile.contentMix} content mix.`);
  }

  if (currentDate) {
    baseReasons.push(
      `Freshness score ${(freshnessScore * 100).toFixed(0)}% using live date ${formatDisplayDate(currentDate)}.`,
    );
  }

  return {
    ...item,
    score: finalScore,
    reasons: [...baseReasons, ...aiResult.reasons].slice(0, 5),
  };
}

function scoreWithRecommendationPlan(item, recommendationPlan) {
  if (!recommendationPlan) {
    return { score: 0, reasons: [] };
  }

  let score = 0;
  const reasons = [];
  const normalizedId = String(item.id);

  if ((recommendationPlan.recommended_item_ids || []).map(String).includes(normalizedId)) {
    score += 45;
    reasons.push("The recommendation engine directly selected this item as a strong match.");
  }

  const preferredDomains = recommendationPlan.preferred_domains || [];
  if (preferredDomains.includes(item.domain)) {
    score += 20;
    reasons.push(`The recommendation engine favored ${item.domain} content for this request.`);
  }

  const preferredTopics = recommendationPlan.preferred_topics || [];
  const matchedTopics = item.topics.filter((topic) => preferredTopics.includes(topic));
  if (matchedTopics.length > 0) {
    score += matchedTopics.length * 10;
    reasons.push(`The recommendation engine emphasized these topics: ${matchedTopics.join(", ")}.`);
  }

  const keywords = recommendationPlan.keywords || [];
  const text = `${item.title} ${item.description}`.toLowerCase();
  const matchedKeywords = keywords.filter((keyword) => text.includes(keyword.toLowerCase()));
  if (matchedKeywords.length > 0) {
    score += Math.min(15, matchedKeywords.length * 5);
    reasons.push(`Keyword match: ${matchedKeywords.join(", ")}.`);
  }

  if (
    recommendationPlan.content_mix_focus &&
    recommendationPlan.content_mix_focus === item.style
  ) {
    score += 10;
    reasons.push(`The recommendation engine asked for more ${item.style} content.`);
  }

  return { score, reasons };
}

async function generateRecommendationPlan() {
  if (!OPENAI_API_KEY) {
    runtime.recommendationPlan = null;
    runtime.engineStatus =
      "No API key found. Add it to config.local.js to enable personalized analysis.";
    updateRecommendations();
    return;
  }

  runtime.engineStatus = "Analyzing your preferences and generating a ranking plan...";
  updateRecommendations();

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY.trim()}`,
      },
      body: JSON.stringify(buildOpenAiRequest(state, LOCAL_CATALOG)),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API returned HTTP ${response.status}: ${errorText}`);
    }

    const payload = await response.json();
    const rawText = extractOpenAiText(payload);
    const parsedPlan = JSON.parse(rawText);
    runtime.recommendationPlan = normalizeRecommendationPlan(parsedPlan);
    runtime.engineStatus = runtime.recommendationPlan.summary;
  } catch (error) {
    runtime.recommendationPlan = null;
    runtime.engineStatus = `Personalized analysis failed. Falling back to local scoring. ${error.message}`;
    console.warn("OpenAI request failed.", error);
  }

  updateRecommendations();
}

function buildOpenAiRequest(profile, catalog) {
  const catalogForPrompt = catalog.map((item) => ({
    id: String(item.id),
    title: item.title,
    domain: item.domain,
    topics: item.topics,
    mood: item.mood,
    duration: item.duration,
    style: item.style,
    description: item.description,
  }));

  return {
    model: OPENAI_MODEL,
    reasoning: { effort: "low" },
    input: [
      {
        role: "developer",
        content:
          "You are a recommendation planner. Read the user profile and catalog, then return only structured JSON describing which items best match the user and why.",
      },
      {
        role: "user",
        content: `User profile:\n${JSON.stringify(
          {
            userName: profile.userName,
            mood: profile.mood,
            duration: profile.duration,
            contentMix: profile.contentMix,
            topics: profile.topics,
            domains: profile.domains,
            request: profile.userPrompt,
          },
          null,
          2,
        )}\n\nCatalog:\n${JSON.stringify(catalogForPrompt, null, 2)}`,
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "recommendation_plan",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            summary: { type: "string" },
            preferred_domains: {
              type: "array",
              items: { type: "string", enum: DOMAINS },
            },
            preferred_topics: {
              type: "array",
              items: { type: "string", enum: TOPICS },
            },
            keywords: {
              type: "array",
              items: { type: "string" },
            },
            content_mix_focus: {
              type: "string",
              enum: ["balanced", "learning", "entertainment"],
            },
            recommended_item_ids: {
              type: "array",
              items: { type: "string" },
            },
            explanation: { type: "string" },
          },
          required: [
            "summary",
            "preferred_domains",
            "preferred_topics",
            "keywords",
            "content_mix_focus",
            "recommended_item_ids",
            "explanation",
          ],
        },
      },
    },
  };
}

function extractOpenAiText(payload) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text;
  }

  const output = payload.output || [];
  for (const item of output) {
    const content = item.content || [];
    for (const block of content) {
      if (typeof block.text === "string" && block.text.trim()) {
        return block.text;
      }
      if (block.type === "output_text" && typeof block.text === "string" && block.text.trim()) {
        return block.text;
      }
    }
  }

  throw new Error("No structured text was returned by the OpenAI API.");
}

function normalizeRecommendationPlan(plan) {
  return {
    summary: plan.summary || "GPT generated a recommendation plan.",
    preferred_domains: Array.isArray(plan.preferred_domains) ? plan.preferred_domains : [],
    preferred_topics: Array.isArray(plan.preferred_topics) ? plan.preferred_topics : [],
    keywords: Array.isArray(plan.keywords) ? plan.keywords : [],
    content_mix_focus: plan.content_mix_focus || "balanced",
    recommended_item_ids: Array.isArray(plan.recommended_item_ids)
      ? plan.recommended_item_ids.map(String)
      : [],
    explanation: plan.explanation || "",
  };
}

function buildProfileSummary(profile, recommendations, recommendationPlan) {
  const topicText =
    profile.topics.length > 0 ? profile.topics.map(capitalize).join(", ") : "any topic";
  const domainText =
    profile.domains.length > 0
      ? profile.domains.map(capitalize).join(", ")
      : "all content domains";

  if (recommendationPlan) {
    return `${recommendationPlan.summary} Top matches are now ranked using both your profile and the generated recommendation plan across ${domainText}.`;
  }

  if (recommendations.length === 0) {
    return `Looking for ${domainText} around ${topicText}, but the current filters are very strict.`;
  }

  return `Showing ${recommendations.length} picks for a ${profile.mood} session, focused on ${topicText}, across ${domainText}.`;
}

function calculateTopicSimilarity(itemTopics, preferredTopics) {
  if (preferredTopics.length === 0) {
    return 0.2;
  }

  const overlapCount = itemTopics.filter((topic) => preferredTopics.includes(topic)).length;
  return overlapCount / preferredTopics.length;
}

function calculateFreshnessScore(item, currentDate) {
  if (!currentDate || !item.publishedAt) {
    return 0;
  }

  const publishedDate = new Date(item.publishedAt);
  if (Number.isNaN(publishedDate.getTime())) {
    return 0.2;
  }

  const diffInMs = currentDate.getTime() - publishedDate.getTime();
  const diffInDays = Math.max(0, Math.floor(diffInMs / (1000 * 60 * 60 * 24)));

  if (item.domain === "news") {
    return clamp(1 - diffInDays / 14, 0, 1);
  }

  return clamp(1 - diffInDays / 180, 0, 1);
}

async function fetchCurrentDateFromApi() {
  try {
    const response = await fetch("https://worldtimeapi.org/api/timezone/Asia/Kolkata");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    const apiDate = new Date(payload.datetime);
    if (Number.isNaN(apiDate.getTime())) {
      throw new Error("Invalid API date");
    }

    runtime.currentDate = apiDate;
    runtime.dateSource = `Live date from World Time API: ${formatDisplayDate(apiDate)}.`;
  } catch (error) {
    const fallbackDate = new Date();
    runtime.currentDate = fallbackDate;
    runtime.dateSource = `Date API unavailable, using browser date: ${formatDisplayDate(fallbackDate)}.`;
    console.warn("Falling back to browser date because API call failed.", error);
  }

  updateRecommendations();
}

function readableDuration(duration) {
  if (duration === "short") return "short";
  if (duration === "medium") return "medium";
  return "long";
}

function formatDisplayDate(date) {
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function cloneProfile(profile) {
  return {
    ...profile,
    topics: [...profile.topics],
    domains: [...profile.domains],
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
