import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Public JSON results, e.g. for a WhatsApp bot: GET /api/polls/(code)
export async function GET(_request: Request, ctx: RouteContext<"/api/polls/[code]">) {
  await connection();
  const { code } = await ctx.params;

  const notFound = () => Response.json({ error: "Poll not found" }, { status: 404 });

  // Codes are 6 lowercase hex characters (made by the database).
  if (!/^[0-9a-f]{6}$/.test(code)) return notFound();

  const supabase = await createClient();
  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id, question, is_open")
    .eq("code", code)
    .maybeSingle();

  if (pollError) return Response.json({ error: "Couldn't load the poll" }, { status: 500 });
  if (!poll) return notFound();

  const { data: rows, error: resultsError } = await supabase
    .from("poll_results")
    .select("label, votes")
    .eq("poll_id", poll.id)
    .order("position");

  if (resultsError) {
    return Response.json({ error: "Couldn't load the results" }, { status: 500 });
  }

  const results = (rows ?? []).map(({ label, votes }) => ({ label, votes }));
  const total = results.reduce((sum, r) => sum + r.votes, 0);

  return Response.json({ question: poll.question, isOpen: poll.is_open, total, results });
}
