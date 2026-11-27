"use client";

import { useId, useState, type FormEvent } from "react";
import {
  DESCRIPTION_MAX_LENGTH,
  TASK_STATUSES,
  TITLE_MAX_LENGTH,
  type ActionResult,
  type TaskInput,
} from "@/lib/tasks/types";

export type TaskFormProps = {
  submitLabel: string;
  label?: string;
  initialTask?: TaskInput;
  onSubmit: (formData: FormData) => Promise<ActionResult>;
  onCancel?: () => void;
};

const inputClassName =
  "w-full rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-800";

export function TaskForm({
  submitLabel,
  label,
  initialTask,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId();
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(initialTask?.description ?? "");
  const [status, setStatus] = useState(initialTask?.status ?? "todo");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("タイトルを入力してください");
      return;
    }

    setPending(true);
    const result = await onSubmit(new FormData(event.currentTarget));
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    if (!initialTask) {
      setTitle("");
      setDescription("");
      setStatus("todo");
    }
  }

  return (
    <form
      aria-label={label}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900"
    >
      <label htmlFor={`${id}-title`} className="text-sm font-medium">
        タイトル
      </label>
      <input
        id={`${id}-title`}
        name="title"
        value={title}
        maxLength={TITLE_MAX_LENGTH}
        required
        onChange={(event) => setTitle(event.target.value)}
        className={inputClassName}
      />
      <label htmlFor={`${id}-description`} className="text-sm font-medium">
        説明
      </label>
      <textarea
        id={`${id}-description`}
        name="description"
        value={description}
        maxLength={DESCRIPTION_MAX_LENGTH}
        rows={2}
        onChange={(event) => setDescription(event.target.value)}
        className={inputClassName}
      />
      <label htmlFor={`${id}-status`} className="text-sm font-medium">
        ステータス
      </label>
      <select
        id={`${id}-status`}
        name="status"
        value={status}
        onChange={(event) => setStatus(event.target.value as TaskInput["status"])}
        className={inputClassName}
      >
        {TASK_STATUSES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-zinc-900 px-3 py-1 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded px-3 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
