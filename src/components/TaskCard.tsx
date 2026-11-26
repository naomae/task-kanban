"use client";

export type TaskCardProps = {
  title: string;
  description?: string;
  onDelete?: () => void;
};

export function TaskCard({ title, description, onDelete }: TaskCardProps) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <h3 className="font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="mt-2 text-sm text-red-600 hover:underline"
        >
          削除
        </button>
      )}
    </article>
  );
}
