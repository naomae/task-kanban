"use client";

export type TaskCardProps = {
  title: string;
  description?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function TaskCard({ title, description, onEdit, onDelete }: TaskCardProps) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <h3 className="font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
      {(onEdit || onDelete) && (
        <div className="mt-2 flex gap-3">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="text-sm text-zinc-700 hover:underline dark:text-zinc-300"
            >
              編集
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="text-sm text-red-600 hover:underline"
            >
              削除
            </button>
          )}
        </div>
      )}
    </article>
  );
}
