"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/tasks/types";
import { parseTaskInput } from "@/lib/tasks/validation";

const missingIdError: ActionResult = { ok: false, error: "タスクが指定されていません" };

export async function createTask(formData: FormData): Promise<ActionResult> {
  const parsed = parseTaskInput(formData);
  if (!parsed.ok) return parsed;

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert(parsed.data);
  if (error) return { ok: false, error: "タスクの追加に失敗しました" };

  refresh();
  return { ok: true };
}

export async function updateTask(id: string, formData: FormData): Promise<ActionResult> {
  if (!id) return missingIdError;
  const parsed = parseTaskInput(formData);
  if (!parsed.ok) return parsed;

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update(parsed.data).eq("id", id);
  if (error) return { ok: false, error: "タスクの更新に失敗しました" };

  refresh();
  return { ok: true };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  if (!id) return missingIdError;

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return { ok: false, error: "タスクの削除に失敗しました" };

  refresh();
  return { ok: true };
}
