import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Results as a spreadsheet: GET /api/polls/(code)/csv
export async function GET(_request: Request, ctx: RouteContext<"/api/polls/[code]/csv">) {
  await connection();
  const { code } = await ctx.params;
  if (!/^[0-9a-f]{6}$/.test(code)) return Response.json({ error: "Poll not found" }, { status: 404 });

  const supabase = await createClient();
  const { data: poll } = await supabase
    .from("polls")
    .select("id, question, is_open")
    .eq("code", code)
    .maybeSingle();
  if (!poll) return Response.json({ error: "Poll not found" }, { status: 404 });

  const { data: rows, error } = await supabase
    .from("poll_results")
    .select("label, votes")
    .eq("poll_id", poll.id)
    .order("position");
  if (error) return Response.json({ error: "Couldn't load the results" }, { status: 500 });

  const results = rows ?? [];
  const total = results.reduce((sum, r) => sum + r.votes, 0);
  const lines = [
    ["Question", poll.question],
    ["Status", poll.is_open ? "Open" : "Closed"],
    [],
    ["Option", "Votes", "Percent"],
    ...results.map((r) => [r.label, String(r.votes), total ? `${Math.round((r.votes / total) * 100)}%` : "0%"]),
    ["Total", String(total), total ? "100%" : "0%"],
  ];

  return new Response(lines.map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dibo-${code}.csv"`,
    },
  });
}

// Quote every cell, and stop a label like "=SUM(...)" running as a formula in Excel.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
