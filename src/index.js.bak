import offers from "./offers.json";

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/api/offers") {
      const flow = url.searchParams.get("flow");
      const q = (url.searchParams.get("q") || "").toLowerCase().trim();

      const filtered = offers.filter((o) => {
        const matchesFlow = !flow || flow === "All" || o.conversionFlow === flow;
        const matchesQ = !q || o.name.toLowerCase().includes(q);
        return matchesFlow && matchesQ;
      });

      return new Response(JSON.stringify({ total: filtered.length, offers: filtered }), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "access-control-allow-origin": "*",
        },
      });
    }

    if (url.pathname.startsWith("/go/")) {
      const slug = url.pathname.replace("/go/", "");
      const offer = offers.find((o) => o.slug === slug);
      if (!offer || !offer.targetUrl.startsWith("http")) {
        return new Response("Offer not found", { status: 404 });
      }
      return Response.redirect(offer.targetUrl, 302);
    }

    return new Response("OK - use /api/offers or /go/<slug>", { status: 200 });
  },
};
