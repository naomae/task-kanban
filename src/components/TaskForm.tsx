"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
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
  className?: string;
};

export function TaskForm({
  submitLabel,
  label,
  initialTask,
  onSubmit,
  onCancel,
  className,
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
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor={`${id}-title`}>タイトル</Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {title.length}/{TITLE_MAX_LENGTH}
          </span>
        </div>
        <Input
          id={`${id}-title`}
          name="title"
          value={title}
          maxLength={TITLE_MAX_LENGTH}
          required
          placeholder="例: 資料を作成する"
          aria-invalid={error ? true : undefined}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-description`}>説明</Label>
        <Textarea
          id={`${id}-description`}
          name="description"
          value={description}
          maxLength={DESCRIPTION_MAX_LENGTH}
          rows={2}
          placeholder="詳細やメモ（任意）"
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-status`}>ステータス</Label>
        <NativeSelect
          id={`${id}-status`}
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as TaskInput["status"])}
          className="w-full"
        >
          {TASK_STATUSES.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            キャンセル
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
