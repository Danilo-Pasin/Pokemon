import { serve } from "https://deno.land/std/http/server.ts";
import { pg } from "https://deno.land/x/postgres@0.53.0/mod.ts";

const POSTGRES_URL = Deno.env.get("POSTGRES_URL")!;

serve(async (_req) => {
  try {
    const { rows } = await pg`SELECT * FROM pokemon_cards`;
    return new Response(JSON.stringify({ cards: rows }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("Database error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Database error" }),
      { headers: { "Content-Type": "application/json" }, status: 500 }
    );
  }
});

export const config = {
  runtime: "edge",
};