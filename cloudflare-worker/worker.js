const routes = {
  "/weather": "https://api.open-meteo.com/v1/forecast",
  "/air-quality": "https://air-quality-api.open-meteo.com/v1/air-quality",
  "/geocoding": "https://geocoding-api.open-meteo.com/v1/search"
};

export default {
  async fetch(request, env, ctx) {
    if (!env.API_TOKEN ||
        request.headers.get("Authorization") !== `Bearer ${env.API_TOKEN}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405 });
    }

    const url = new URL(request.url);

    if (!Object.hasOwn(routes, url.pathname)) {
      return new Response("Not found", { status: 404 });
    }

    const upstream = new URL(routes[url.pathname]);
    upstream.search = url.search;
    upstream.searchParams.sort();

    const cacheKey = new Request(upstream.toString());
    const cache = caches.default;
    const cached = await cache.match(cacheKey);

    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(upstream.toString(), {
        signal: AbortSignal.timeout(25000)
      });

      if (!response.ok) {
        return response;
      }

      const result = new Response(response.body, response);
      result.headers.set("Cache-Control", "public, max-age=600");

      ctx.waitUntil(cache.put(cacheKey, result.clone()));

      return result;
    } catch (error) {
      return Response.json(
        { error: "Upstream request failed", detail: error.message },
        { status: 502 }
      );
    }
  }
};
