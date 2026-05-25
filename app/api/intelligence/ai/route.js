import { NextResponse } from "next/server";
import Groq from "groq-sdk";

// ─────────────────────────────────────────────────────────────
//  Groq SDK
// ─────────────────────────────────────────────────────────────
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─────────────────────────────────────────────────────────────
//  Fallback — frontend always gets a valid shape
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
    currentCondition: "AI analysis could not be completed. Please try again shortly.",
  },
  culturalRedFlags: ["Analysis unavailable — please retry"],
  historyTimeline: [
    { year: "—", event: "Timeline could not be generated. Please try again." },
  ],
  deepHistoryAvailable: false,
};

// ─────────────────────────────────────────────────────────────
//  JSON Sanitizer
// ─────────────────────────────────────────────────────────────
function sanitizeJSON(raw) {
  let text = raw;
  text = text.replace(/^\uFEFF/, "");
  text = text.replace(/```json\n?/gi, "");
  text = text.replace(/```\n?/g, "");

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  text = text.replace(/,\s*([}\]])/g, "$1");
  return text.trim();
}

// ─────────────────────────────────────────────────────────────
//  Groq Deep Analysis — expanded timeline (10-15 events)
// ─────────────────────────────────────────────────────────────
async function fetchGroqAnalysis(countryName) {
  const SYSTEM_INSTRUCTION = `You are a senior Market Intelligence Analyst specializing in the Chinese "Chuhai" (出海 — Going Global) business strategy.

CRITICAL RULES:
- Return ONLY a raw JSON object. No markdown, no code fences, no backticks, no explanation.
- Your entire response must be directly parseable by JSON.parse().`;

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
    { "year": "YYYY", "event": "Major historical event — brief description" }
  ]
}

IMPORTANT: For historyTimeline, return 10-15 major events spanning from the most recent (2024-2025) all the way back to at least the 1900s or earlier founding/independence events. Sort from NEWEST to OLDEST. Include:
- Recent economic/political milestones (2020s)
- Major turning points (2000s-2010s)
- Key 20th century events (wars, independence, regime changes)
- Earlier foundational events if significant

Be specific, factual, and current. Focus on data useful for a Chinese company evaluating market entry.`;

  const MODEL_CHAIN = ["llama-3.3-70b-versatile", "meta-llama/llama-4-scout-17b-16e-instruct"];

  for (const model of MODEL_CHAIN) {
    try {
      console.log(`[AI] Attempting model: ${model} for "${countryName}"`);

      const chatCompletion = await groq.chat.completions.create({
        model,
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          { role: "user", content: USER_PROMPT },
        ],
        temperature: 0.4,
        max_tokens: 3072,
        response_format: { type: "json_object" },
      });

      const rawText = chatCompletion.choices?.[0]?.message?.content;
      console.log(`[AI] Raw Output (${model}):`, rawText?.slice(0, 300) ?? "NULL");

      if (!rawText || rawText.trim().length === 0) {
        throw new Error("Empty response from Groq");
      }

      const cleaned = sanitizeJSON(rawText);

      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error(`[AI] ✗ JSON.parse FAILED for ${model}: ${parseErr.message}`);
        console.error(`[AI]   Raw: ${rawText.slice(0, 500)}`);
        continue;
      }

      console.log(`[AI] ✓ Success with ${model} — capital: ${parsed.capital}, timeline: ${parsed.historyTimeline?.length ?? 0} events`);
      return parsed;
    } catch (err) {
      console.warn(`[AI] ${model} failed: ${err.message?.slice(0, 200)}`);
      if (model === MODEL_CHAIN[MODEL_CHAIN.length - 1]) {
        console.error("[AI] All models exhausted.");
      }
    }
  }

  return { ...FALLBACK_AI };
}

// ─────────────────────────────────────────────────────────────
//  POST  /api/intelligence/ai
//  Heavy Groq analysis — economy, politics, red flags, timeline
// ─────────────────────────────────────────────────────────────

export async function POST(request) {
  let countryName = "Unknown";

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    countryName = body?.countryName;

    if (!countryName || typeof countryName !== "string") {
      return NextResponse.json({ error: "Missing 'countryName'." }, { status: 400 });
    }

    const trimmed = countryName.trim();
    console.log(`\n${"═".repeat(50)}`);
    console.log(`[AI API] ▶ Deep analysis for: "${trimmed}"`);

    const groqData = await fetchGroqAnalysis(trimmed);

    const timelineEvents = groqData.historyTimeline ?? FALLBACK_AI.historyTimeline;

    const response = {
      country: trimmed,
      capital: groqData.capital ?? FALLBACK_AI.capital,
      economy: groqData.economy ?? FALLBACK_AI.economy,
      politics: groqData.politics ?? FALLBACK_AI.politics,
      culturalRedFlags: groqData.culturalRedFlags ?? FALLBACK_AI.culturalRedFlags,
      historyTimeline: timelineEvents,
      deepHistoryAvailable: timelineEvents.length > 5,
    };

    console.log(`[AI API] ✓ Returning 200 for "${trimmed}" (${timelineEvents.length} timeline events)\n`);
    return NextResponse.json(response, { status: 200 });

  } catch (err) {
    console.error(`[AI API] ☠ Error for "${countryName}":`, err);
    return NextResponse.json(
      { country: countryName ?? "Unknown", ...FALLBACK_AI },
      { status: 200 }
    );
  }
}
