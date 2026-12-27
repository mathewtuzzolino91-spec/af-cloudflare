import offers from "./offers.json";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "Content-Type",
};

function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { ...CORS_HEADERS, allow: "GET, HEAD, OPTIONS" },
      });
    }

    if (url.pathname === "/api/offers") {
      const flow = (url.searchParams.get("flow") || "all").toLowerCase().trim();
      const q = (url.searchParams.get("q") || "").toLowerCase().trim();

      const list = Array.isArray(offers) ? offers : [];
      const filtered = list.filter((o) => {
        const offerFlow = String(o?.conversionFlow || "").toLowerCase().trim();
        const offerName = String(o?.name || "").toLowerCase();
        const matchesFlow = flow === "all" || offerFlow === flow;
        const matchesQ = !q || offerName.includes(q);
        return matchesFlow && matchesQ;
      });

      return new Response(
        JSON.stringify({ total: filtered.length, offers: filtered }),
        {
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            ...CORS_HEADERS,
          },
        }
      );
    }

    if (url.pathname.startsWith("/go/")) {
      const slug = decodeURIComponent(url.pathname.slice(4)).trim();
      const list = Array.isArray(offers) ? offers : [];
      const offer = list.find((o) => o?.slug === slug || o?.id === slug || String(o?.id) === slug);
      const dest = offer?.ctaUrl || offer?.targetUrl;

      if (!offer || !isSafeHttpUrl(dest)) {
        return new Response("Offer not found", { status: 404 });
      }
      return Response.redirect(dest, 302);
    }

    const html = `<!doctype html><meta charset="utf-8"><title>Offers</title><h1>AdultForce Offers</h1><p><a href="/api/offers">View JSON Offers</a></p><p>Use <code>/go/&lt;slug&gt;</code> to redirect.</p>`;
    return new Response(html, {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  },
};
