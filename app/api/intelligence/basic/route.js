import { NextResponse } from "next/server";

// ─────────────────────────────────────────────────────────────
//  GET/POST  /api/intelligence/basic
//  Wikipedia Summary — instant data for the modal first-paint
// ─────────────────────────────────────────────────────────────

async function fetchWikipediaSummary(countryName) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;

  try {
    console.log(`[Basic] Wikipedia fetch: ${url}`);
    const res = await fetch(url, {
      headers: { "User-Agent": "CultureLensAI/2.0 (contact@culturelens.ai)" },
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

    const wikipedia = await fetchWikipediaSummary(trimmed);

    const response = {
      country: trimmed,
      wikipedia: {
        title: wikipedia.title,
        summary: wikipedia.extract,
        thumbnail: wikipedia.thumbnail,
        coordinates: wikipedia.coordinates,
        description: wikipedia.description,
      },
    };

    console.log(`[Basic API] ✓ Returning 200 for "${trimmed}"`);
    return NextResponse.json(response, { status: 200 });

  } catch (err) {
    console.error(`[Basic API] ☠ Error for "${countryName}":`, err);
    return NextResponse.json(
      {
        country: countryName ?? "Unknown",
        wikipedia: { title: countryName, summary: null, thumbnail: null, coordinates: null, description: null },
      },
      { status: 200 }
    );
  }
}
