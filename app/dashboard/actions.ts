"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type PollState = {
  ok: boolean;
  message: string;
  code?: string; // the new poll's code, on success
  // What was typed, so a mistake doesn't wipe the form.
  values?: { question: string; options: string[] };
} | null;

// Count characters the way Postgres does (an emoji is one character).
const chars = (s: string) => [...s].length;

// Never trust input: check it before it goes to Supabase.
function readInput(formData: FormData) {
  const question = String(formData.get("question") ?? "").trim();
  const typed = formData.getAll("option").map((v) => String(v).trim());
  const options = typed.filter((o) => o !== ""); // empty boxes are ignored
  const values = { question, options: typed };

  let problem: string | null = null;
  if (question === "") problem = "Write a question.";
  else if (chars(question) > 120)
    problem = "Keep the question to 120 characters or fewer.";
  else if (options.length < 2) problem = "Add at least 2 options.";
  else if (options.length > 6) problem = "Use at most 6 options.";
  else if (options.some((o) => chars(o) > 60))
    problem = "Keep each option to 60 characters or fewer.";
  else {
    const seen = new Set<string>();
    for (const o of options) {
      const key = o.toLowerCase();
      if (seen.has(key)) {
        problem = `Two options are the same: "${o}".`;
        break;
      }
      seen.add(key);
    }
  }
  return { question, options, values, problem };
}

export async function createPoll(
  _prev: PollState,
  formData: FormData,
): Promise<PollState> {
  const { question, options, values, problem } = readInput(formData);
  if (problem) return { ok: false, message: problem, values };

  const supabase = await createClient();

  // No owner_id and no code: the database fills them in.
  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .insert({ question })
    .select("id, code")
    .single();

  if (pollError || !poll) {
    return {
      ok: false,
      message: `Couldn't save the poll: ${pollError?.message ?? "unknown error"}`,
      values,
    };
  }

  const { error: optionsError } = await supabase.from("options").insert(
    options.map((label, position) => ({ poll_id: poll.id, label, position })),
  );

  if (optionsError) {
    // Don't leave a poll with no options behind.
    await supabase.from("polls").delete().eq("id", poll.id);
    return {
      ok: false,
      message: `Couldn't save the options: ${optionsError.message}`,
      values,
    };
  }

  revalidatePath("/dashboard");
  return { ok: true, message: "Poll created", code: poll.code };
}

export type ToggleResult = { ok: boolean; message: string };

// Close or reopen a poll. No owner check here on purpose: row-level security
// only lets a host update their own polls, so anyone else's update changes 0 rows.
export async function setPollOpen(
  pollId: number,
  isOpen: boolean,
): Promise<ToggleResult> {
  // Never trust input, even from our own buttons.
  if (!Number.isSafeInteger(pollId) || pollId <= 0 || typeof isOpen !== "boolean") {
    return { ok: false, message: "That poll doesn't exist, or it isn't yours." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("polls")
    .update({ is_open: isOpen })
    .eq("id", pollId)
    .select("id");

  if (error) return { ok: false, message: `Couldn't update the poll: ${error.message}` };
  if (!data || data.length === 0) {
    return { ok: false, message: "That poll doesn't exist, or it isn't yours." };
  }

  revalidatePath("/dashboard");
  return { ok: true, message: isOpen ? "Poll reopened" : "Voting closed" };
}

// Delete a poll; its options and votes go with it (on delete cascade).
// Again no owner check here: row-level security only lets a host delete their own.
export async function deletePoll(pollId: number): Promise<ToggleResult> {
  if (!Number.isSafeInteger(pollId) || pollId <= 0) {
    return { ok: false, message: "That poll doesn't exist, or it isn't yours." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("polls").delete().eq("id", pollId).select("id");

  if (error) return { ok: false, message: `Couldn't delete the poll: ${error.message}` };
  if (!data || data.length === 0) {
    return { ok: false, message: "That poll doesn't exist, or it isn't yours." };
  }

  revalidatePath("/dashboard");
  return { ok: true, message: "Poll deleted" };
}
