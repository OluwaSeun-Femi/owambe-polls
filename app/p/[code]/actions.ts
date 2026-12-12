"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/components/ResultBars";

export type VoteState = {
  ok: boolean;
  message: string;
  results?: Result[];
  mine?: number;
  closed?: boolean;
} | null;

const ONE_YEAR = 60 * 60 * 24 * 365;
const positiveInt = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

export async function vote(
  _prev: VoteState,
  formData: FormData,
): Promise<VoteState> {
  // Never trust input: both ids must be real positive whole numbers.
  const pollId = positiveInt(formData.get("poll_id"));
  const optionId = positiveInt(formData.get("option_id"));
  if (!pollId || !optionId) return { ok: false, message: "Pick an option." };

  // One vote per browser: a random voter_id kept in a cookie for a year.
  const cookieStore = await cookies();
  let voterId = cookieStore.get("voter_id")?.value;
  if (!voterId) {
    voterId = crypto.randomUUID();
    cookieStore.set("voter_id", voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ONE_YEAR,
      path: "/",
    });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("votes")
    .insert({ poll_id: pollId, option_id: optionId, voter_id: voterId });

  // The database keeps the rules; we just explain its answer.
  let state: VoteState;
  if (!error) state = { ok: true, message: "Vote counted!", mine: optionId };
  else if (error.code === "23505")
    state = { ok: false, message: "You've already voted on this poll." };
  else if (error.code === "42501")
    state = { ok: false, message: "This poll is closed.", closed: true };
  else if (error.code === "23503")
    state = { ok: false, message: "That option isn't on this poll." };
  else return { ok: false, message: `Couldn't save your vote: ${error.message}` };

  const { data: results } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", pollId)
    .order("position");

  return { ...state, results: results ?? [] };
}
