import { NextResponse } from "next/server";

// ─────────────────────────────────────────────────────────────
//  GET/POST  /api/intelligence/basic
//  Wikipedia Summary + Quick Timeline — instant data for modal first-paint
// ─────────────────────────────────────────────────────────────

async function fetchWikipediaSummary(countryName) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;

  try {
    console.log(`[Basic] Wikipedia fetch: ${url}`);
    const res = await fetch(url, {
      headers: { "User-Agent": "CultureLensAI/3.0 (contact@culturelens.ai)" },
    });

    if (!res.ok) {
      console.warn(`[Basic] Wikipedia HTTP ${res.status} for "${countryName}"`);
      return { extract: null, title: countryName, thumbnail: null, coordinates: null, description: null };
    }

    const data = await res.json();
    console.log(`[Basic] ✓ Wikipedia summary for "${data.title}" (${data.extract?.length ?? 0} chars)`);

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
    console.error("[Basic] Wikipedia failed:", err.message);
    return { extract: null, title: countryName, thumbnail: null, coordinates: null, description: null };
  }
}

// ─────────────────────────────────────────────────────────────
//  Quick Timeline Extraction from Wikipedia Mobile Sections
//  Parses year patterns from section headings & lead paragraphs
// ─────────────────────────────────────────────────────────────

async function fetchQuickTimeline(countryName) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/mobile-sections/${encodeURIComponent(countryName)}`;

  try {
    console.log(`[Basic] Wikipedia sections fetch for timeline: ${countryName}`);
    const res = await fetch(url, {
      headers: { "User-Agent": "CultureLensAI/3.0 (contact@culturelens.ai)" },
    });

    if (!res.ok) {
      console.warn(`[Basic] Wikipedia sections HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    const events = [];
    const seenYears = new Set();

    // Regex to match years 1000-2029, excluding things like population numbers
    const yearRegex = /\b(1[0-9]{3}|20[0-2][0-9])\b/g;

    // Process sections — skip references, see also, notes, external links
    const skipSections = /references|see also|notes|external links|bibliography|further reading|footnotes/i;

    const sections = data.remaining?.sections ?? [];

    for (const section of sections) {
      if (skipSections.test(section.line ?? "")) continue;

      const htmlText = section.text ?? "";
      // Strip HTML tags for clean text extraction
      const plainText = htmlText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

      // Split into sentences
      const sentences = plainText.split(/(?<=[.!?])\s+/);

      for (const sentence of sentences) {
        const matches = sentence.match(yearRegex);
        if (!matches) continue;

        for (const yearStr of matches) {
          const year = parseInt(yearStr, 10);

          // Filter out likely non-event numbers (population counts, coordinates, etc.)
          if (year < 1200 || seenYears.has(yearStr)) continue;

          // Extract a clean event description (trim around the year mention)
          let eventText = sentence.trim();
          // Keep it concise — max 120 chars
          if (eventText.length > 140) {
            eventText = eventText.slice(0, 137) + "…";
          }

          // Skip very short or meaningless snippets
          if (eventText.length < 20) continue;

          seenYears.add(yearStr);
          events.push({ year: yearStr, event: eventText });

          // Limit to ~8 events from Wikipedia parsing
          if (events.length >= 8) break;
        }
        if (events.length >= 8) break;
      }
      if (events.length >= 8) break;
    }

    // Sort descending (newest first)
    events.sort((a, b) => parseInt(b.year, 10) - parseInt(a.year, 10));

    console.log(`[Basic] ✓ Extracted ${events.length} quick timeline events`);
    return events;

  } catch (err) {
    console.error("[Basic] Timeline extraction failed:", err.message);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
//  POST handler
// ─────────────────────────────────────────────────────────────

export async function POST(request) {
  let countryName = "Unknown";

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON in request body." },
        { status: 400 }
      );
    }

    countryName = body?.countryName;

    if (!countryName || typeof countryName !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'countryName'." },
        { status: 400 }
      );
    }

    const trimmed = countryName.trim();
    console.log(`\n${"─".repeat(50)}`);
    console.log(`[Basic API] ▶ Request for: "${trimmed}"`);

    // Parallel: Wikipedia summary + quick timeline extraction
    const [wikipedia, quickTimeline] = await Promise.all([
      fetchWikipediaSummary(trimmed),
      fetchQuickTimeline(trimmed),
    ]);

    const response = {
      country: trimmed,
      wikipedia: {
        title: wikipedia.title,
        summary: wikipedia.extract,
        thumbnail: wikipedia.thumbnail,
        coordinates: wikipedia.coordinates,
        description: wikipedia.description,
      },
      quickTimeline,
    };

    console.log(`[Basic API] ✓ Returning 200 for "${trimmed}" (${quickTimeline.length} timeline events)`);
    return NextResponse.json(response, { status: 200 });

  } catch (err) {
    console.error(`[Basic API] ☠ Error for "${countryName}":`, err);
    return NextResponse.json(
      {
        country: countryName ?? "Unknown",
        wikipedia: { title: countryName, summary: null, thumbnail: null, coordinates: null, description: null },
        quickTimeline: [],
      },
      { status: 200 }
    );
  }
}
