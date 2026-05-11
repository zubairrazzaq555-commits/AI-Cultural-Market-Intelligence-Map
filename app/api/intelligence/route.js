import { NextResponse } from "next/server";
import Groq from "groq-sdk";

// ─────────────────────────────────────────────────────────────
//  Groq SDK Initialization
// ─────────────────────────────────────────────────────────────
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─────────────────────────────────────────────────────────────
//  Safe Fallback — returned whenever AI analysis fails
//  Guarantees the frontend always gets a valid shape
// ─────────────────────────────────────────────────────────────
const FALLBACK_AI = {
  capital: "N/A",
  economy: {
    growthRate: "Unavailable — AI analysis encountered an error",
    topImports: ["Data unavailable"],
    topExports: ["Data unavailable"],
    topCompanies: ["Data unavailable"],
  },
  politics: {
    currentCondition:
      "AI analysis could not be completed. Please try again shortly.",
  },
  culturalRedFlags: ["Analysis unavailable — please retry"],
  historyTimeline: [
    { year: "—", event: "Timeline could not be generated. Please try again." },
  ],
};

// ─────────────────────────────────────────────────────────────
//  JSON Sanitizer — strips markdown fences, BOM, trailing
//  commas, and any non-JSON wrapper text the LLM may produce
// ─────────────────────────────────────────────────────────────
function sanitizeJSON(raw) {
  let text = raw;

  // 1. Remove BOM
  text = text.replace(/^\uFEFF/, "");

  // 2. Strip markdown code fences  (```json ... ``` or ``` ... ```)
  text = text.replace(/```json\n?/gi, "");
  text = text.replace(/```\n?/g, "");

  // 3. Strip any leading/trailing conversational filler before/after the JSON
  //    Find the first '{' and last '}' and extract only that
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  // 4. Remove trailing commas before } or ] (common LLM mistake)
  text = text.replace(/,\s*([}\]])/g, "$1");

  return text.trim();
}

// ─────────────────────────────────────────────────────────────
//  Task A — Wikipedia Summary (Instant)
// ─────────────────────────────────────────────────────────────
async function fetchWikipediaSummary(countryName) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;

  try {
    console.log(`[Wikipedia] Fetching: ${url}`);
    const res = await fetch(url, {
      headers: { "User-Agent": "CultureLensAI/2.0 (contact@culturelens.ai)" },
    });

    if (!res.ok) {
      console.warn(`[Wikipedia] HTTP ${res.status} for "${countryName}"`);
      return { extract: null, title: countryName, thumbnail: null, coordinates: null, description: null };
    }

    const data = await res.json();
    console.log(`[Wikipedia] ✓ Got summary for "${data.title}" (${data.extract?.length ?? 0} chars)`);

    return {
      title: data.title ?? countryName,
      extract: data.extract ?? null,
      thumbnail: data.thumbnail?.source ?? null,
      coordinates: data.coordinates
        ? { lat: data.coordinates.lat, lon: data.coordinates.lon }
        : null,
      description: data.description ?? null,
    };
  } catch (err) {
    console.error("[Wikipedia] Fetch failed:", err.message);
    return { extract: null, title: countryName, thumbnail: null, coordinates: null, description: null };
  }
}

// ─────────────────────────────────────────────────────────────
//  Task B — Groq / LLaMA Deep Analysis (AI Agent)
//  Perspective: Chinese 'Chuhai' (Going Global) business lens
// ─────────────────────────────────────────────────────────────
async function fetchGroqAnalysis(countryName) {
  const SYSTEM_INSTRUCTION = `You are a senior Market Intelligence Analyst specializing in the Chinese "Chuhai" (出海 — Going Global) business strategy.

CRITICAL RULES:
- Return ONLY a raw JSON object. No markdown, no code fences, no backticks, no explanation, no conversational text.
- Your entire response must be directly parseable by JSON.parse().
- Do not wrap the JSON in \`\`\`json ... \`\`\` blocks.`;

  const USER_PROMPT = `Analyze ${countryName} as a potential market for Chinese business expansion.

Return this EXACT JSON structure:
{
  "capital": "City Name",
  "economy": {
    "growthRate": "X.X% with brief context",
    "topImports": ["item1", "item2", "item3", "item4", "item5"],
    "topExports": ["item1", "item2", "item3", "item4", "item5"],
    "topCompanies": ["company1", "company2", "company3", "company4", "company5"]
  },
  "politics": {
    "currentCondition": "2-3 sentence summary of political stability, trade openness to Chinese investment, and key risks"
  },
  "culturalRedFlags": [
    "Red flag 1 — brief explanation relevant to Chinese businesses",
    "Red flag 2 — brief explanation",
    "Red flag 3 — brief explanation"
  ],
  "historyTimeline": [
    { "year": "YYYY", "event": "Major historical event 1" },
    { "year": "YYYY", "event": "Major historical event 2" },
    { "year": "YYYY", "event": "Major historical event 3" }
  ]
}

Be specific, factual, and current. Focus on data useful for a Chinese company evaluating market entry.`;

  // Model fallback chain — fast → fallback
  const MODEL_CHAIN = ["llama-3.3-70b-versatile", "meta-llama/llama-4-scout-17b-16e-instruct"];

  for (const model of MODEL_CHAIN) {
    try {
      console.log(`[Groq] Attempting model: ${model} for "${countryName}"`);

      const chatCompletion = await groq.chat.completions.create({
        model,
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          { role: "user", content: USER_PROMPT },
        ],
        temperature: 0.4,
        max_tokens: 2048,
        response_format: { type: "json_object" },
      });

      const rawText = chatCompletion.choices?.[0]?.message?.content;

      // ── Detailed logging ──────────────────────────────────
      console.log(`[Groq] Raw Output (${model}):`, rawText?.slice(0, 300) ?? "NULL");

      if (!rawText || rawText.trim().length === 0) {
        throw new Error("Empty response from Groq");
      }

      // ── Sanitize before parsing ───────────────────────────
      const cleaned = sanitizeJSON(rawText);
      console.log(`[Groq] Sanitized (first 200 chars):`, cleaned.slice(0, 200));

      // ── Safe JSON.parse with its own try/catch ────────────
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error(`[Groq] ✗ JSON.parse FAILED for model ${model}`);
        console.error(`[Groq]   Parse error: ${parseErr.message}`);
        console.error(`[Groq]   Raw text was: ${rawText.slice(0, 500)}`);
        // Don't throw — continue to next model in chain
        continue;
      }

      console.log(`[Groq] ✓ Success with model: ${model} — capital: ${parsed.capital}`);
      return parsed;
    } catch (err) {
      console.warn(`[Groq] ${model} failed: ${err.message?.slice(0, 200)}`);
      if (model === MODEL_CHAIN[MODEL_CHAIN.length - 1]) {
        console.error("[Groq] All models exhausted. Returning fallback.");
      }
    }
  }

  // All models failed — return safe fallback
  console.warn("[Groq] Returning FALLBACK_AI data (no model succeeded)");
  return { ...FALLBACK_AI };
}

// ─────────────────────────────────────────────────────────────
//  POST  /api/intelligence
//  Accepts: { countryName: string }
//  Returns: Combined Wikipedia + Groq intelligence dossier
//
//  ★ BULLETPROOF: This handler NEVER returns 500.
//    Every possible failure path returns a valid 200 response.
// ─────────────────────────────────────────────────────────────

export async function POST(request) {
  let countryName = "Unknown";

  try {
    // ── Parse request body ──────────────────────────────────
    let body;
    try {
      body = await request.json();
    } catch (bodyErr) {
      console.error("[Intelligence API] Failed to parse request body:", bodyErr.message);
      return NextResponse.json(
        { error: "Invalid JSON in request body.", expected: '{ "countryName": "Italy" }' },
        { status: 400 }
      );
    }

    countryName = body?.countryName;

    // ── Validation ──────────────────────────────────────────
    if (!countryName || typeof countryName !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'countryName' in request body.", expected: '{ "countryName": "Italy" }' },
        { status: 400 }
      );
    }

    const trimmed = countryName.trim();
    console.log(`\n${"═".repeat(60)}`);
    console.log(`[Intelligence API] ▶ Request for: "${trimmed}"`);
    console.log(`${"═".repeat(60)}`);

    // ── Parallel Fetch: Wikipedia + Groq ────────────────────
    const [wikipedia, groqData] = await Promise.all([
      fetchWikipediaSummary(trimmed),
      fetchGroqAnalysis(trimmed),
    ]);

    console.log(`[Intelligence API] Wikipedia: ${wikipedia.extract ? "✓ has summary" : "✗ no summary"}`);
    console.log(`[Intelligence API] Groq AI:   capital="${groqData.capital}", economy=${groqData.economy?.growthRate ? "✓" : "✗"}`);

    // ── Merge into unified response ─────────────────────────
    const response = {
      country: trimmed,
      // Wikipedia layer
      wikipedia: {
        title: wikipedia.title,
        summary: wikipedia.extract,
        thumbnail: wikipedia.thumbnail,
        coordinates: wikipedia.coordinates,
        description: wikipedia.description,
      },
      // Groq AI layer
      capital: groqData.capital ?? FALLBACK_AI.capital,
      economy: groqData.economy ?? FALLBACK_AI.economy,
      politics: groqData.politics ?? FALLBACK_AI.politics,
      culturalRedFlags: groqData.culturalRedFlags ?? FALLBACK_AI.culturalRedFlags,
      historyTimeline: groqData.historyTimeline ?? FALLBACK_AI.historyTimeline,
    };

    console.log(`[Intelligence API] ✓ Returning 200 for "${trimmed}"\n`);
    return NextResponse.json(response, { status: 200 });

  } catch (err) {
    // ── Ultimate safety net — should never be reached, but ──
    // ── if it is, we STILL return 200 with whatever we have ─
    console.error(`[Intelligence API] ☠ UNEXPECTED TOP-LEVEL ERROR for "${countryName}":`, err);

    return NextResponse.json(
      {
        country: countryName ?? "Unknown",
        wikipedia: { title: countryName, summary: null, thumbnail: null, coordinates: null, description: null },
        ...FALLBACK_AI,
        _error: "An unexpected error occurred. Partial data may be shown.",
      },
      { status: 200 } // ← 200 on purpose so the frontend never gets "Failed to fetch"
    );
  }
}
