"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TaskCard } from "@/components/TaskCard";
import { TaskForm } from "@/components/TaskForm";
import { TASK_STATUSES, type ActionResult, type Task } from "@/lib/tasks/types";

export type KanbanBoardProps = {
  tasks: Task[];
  createTask: (formData: FormData) => Promise<ActionResult>;
  updateTask: (id: string, formData: FormData) => Promise<ActionResult>;
  deleteTask: (id: string) => Promise<ActionResult>;
};

export function KanbanBoard({ tasks, createTask, updateTask, deleteTask }: KanbanBoardProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleUpdate(id: string, formData: FormData) {
    const result = await updateTask(id, formData);
    if (result.ok) setEditingId(null);
    return result;
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const result = await deleteTask(deleteTarget.id);
    setDeleteTarget(null);
    setDeleteError(result.ok ? null : result.error);
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="add-task-heading" className="max-w-md">
        <h2 id="add-task-heading" className="mb-2 text-lg font-semibold">
          タスクを追加
        </h2>
        <TaskForm label="タスクを追加" submitLabel="追加" onSubmit={createTask} />
      </section>

      {deleteError && (
        <p role="alert" className="text-sm text-red-600">
          {deleteError}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {TASK_STATUSES.map((status) => {
          const columnTasks = tasks.filter((task) => task.status === status.value);
          const headingId = `column-${status.value}`;
          return (
            <section
              key={status.value}
              aria-labelledby={headingId}
              className="flex flex-col gap-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800"
            >
              <h2 id={headingId} className="font-semibold">
                {status.label}
              </h2>
              {columnTasks.length === 0 && (
                <p className="text-sm text-zinc-500">タスクはありません</p>
              )}
              {columnTasks.map((task) =>
                editingId === task.id ? (
                  <TaskForm
                    key={task.id}
                    label="タスクを編集"
                    submitLabel="保存"
                    initialTask={{
                      title: task.title,
                      description: task.description,
                      status: task.status,
                    }}
                    onSubmit={(formData) => handleUpdate(task.id, formData)}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <TaskCard
                    key={task.id}
                    title={task.title}
                    description={task.description ?? undefined}
                    onEdit={() => setEditingId(task.id)}
                    onDelete={() => setDeleteTarget(task)}
                  />
                ),
              )}
            </section>
          );
        })}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="タスクを削除"
          message={`「${deleteTarget.title}」を削除しますか？`}
          confirmLabel="削除する"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
