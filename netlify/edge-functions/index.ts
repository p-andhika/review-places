import { Hono } from "https://esm.sh/jsr/@hono/hono@4";
import { handle } from "https://esm.sh/jsr/@hono/hono/netlify";
import { cors } from "https://deno.land/x/hono/middleware.ts";

const app = new Hono();

app.use("*", cors());

app.get("/", (c) => {
  return c.text("Hello there 👋");
});

app.get("/reviews", async (c) => {
  try {
    const params = new URLSearchParams({
      key: Netlify.env.get("GOOGLE_API_KEY"),
      place_id: Netlify.env.get("PLACE_ID"),
      fields: "name,reviews,rating",
    });

    const url = `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Google API error: ${response.statusText}`);
    }

    const data = await response.json();

    return c.json(data);
  } catch (error: any) {
    return c.json(
      { error: "Failed to fetch place details", details: error.message },
      500,
    );
  }
});

export default handle(app);
