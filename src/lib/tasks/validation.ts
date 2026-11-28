import {
  DESCRIPTION_MAX_LENGTH,
  TASK_STATUSES,
  TITLE_MAX_LENGTH,
  type TaskInput,
  type TaskStatus,
} from "@/lib/tasks/types";

export type ParseResult = { ok: true; data: TaskInput } | { ok: false; error: string };

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status.value === value);
}

// フォーム入力をタスクの登録・更新用データに変換し、検証する
export function parseTaskInput(formData: FormData): ParseResult {
  const title = getString(formData, "title");
  const description = getString(formData, "description");
  const status = getString(formData, "status") || "todo";

  if (!title) {
    return { ok: false, error: "タイトルを入力してください" };
  }
  if (title.length > TITLE_MAX_LENGTH) {
    return { ok: false, error: `タイトルは${TITLE_MAX_LENGTH}文字以内で入力してください` };
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return { ok: false, error: `説明は${DESCRIPTION_MAX_LENGTH}文字以内で入力してください` };
  }
  if (!isTaskStatus(status)) {
    return { ok: false, error: "ステータスが不正です" };
  }

  return { ok: true, data: { title, description: description || null, status } };
}
