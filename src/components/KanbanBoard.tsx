"use client";

import {
  AlertCircle,
  Circle,
  CircleCheck,
  CircleDashed,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TaskCard } from "@/components/TaskCard";
import { TaskForm } from "@/components/TaskForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  TASK_STATUSES,
  type ActionResult,
  type Task,
  type TaskStatus,
} from "@/lib/tasks/types";

export type KanbanBoardProps = {
  tasks: Task[];
  createTask: (formData: FormData) => Promise<ActionResult>;
  updateTask: (id: string, formData: FormData) => Promise<ActionResult>;
  deleteTask: (id: string) => Promise<ActionResult>;
};

const statusIcons: Record<TaskStatus, LucideIcon> = {
  todo: Circle,
  in_progress: CircleDashed,
  done: CircleCheck,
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
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      <Card
        role="region"
        aria-labelledby="add-task-heading"
        className="lg:sticky lg:top-6"
      >
        <CardHeader>
          <h2
            id="add-task-heading"
            className="flex items-center gap-2 font-heading text-base font-medium"
          >
            <Plus className="size-4 text-muted-foreground" aria-hidden="true" />
            タスクを追加
          </h2>
        </CardHeader>
        <CardContent>
          <TaskForm label="タスクを追加" submitLabel="追加" onSubmit={createTask} />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        {deleteError && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{deleteError}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasks.filter((task) => task.status === status.value);
            const headingId = `column-${status.value}`;
            const StatusIcon = statusIcons[status.value];
            return (
              <section
                key={status.value}
                aria-labelledby={headingId}
                className="flex min-h-48 flex-col gap-3 rounded-xl border bg-muted/40 p-3 md:min-h-96"
              >
                <div className="flex items-center gap-2 px-1">
                  <StatusIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                  <h2 id={headingId} className="text-sm font-medium">
                    {status.label}
                  </h2>
                  <Badge variant="secondary" className="ml-auto tabular-nums">
                    {columnTasks.length}件
                  </Badge>
                </div>
                {columnTasks.length === 0 && (
                  <p className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                    タスクはありません
                  </p>
                )}
                {columnTasks.map((task) =>
                  editingId === task.id ? (
                    <Card key={task.id} size="sm" className="ring-2 ring-ring/50">
                      <CardContent>
                        <TaskForm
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
                      </CardContent>
                    </Card>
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
