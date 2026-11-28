import { createTask, deleteTask, updateTask } from "@/app/actions";
import { AlertCircle } from "lucide-react";
import { KanbanBoard } from "@/components/KanbanBoard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/server";

// tasks を取得してカンバンボードに渡す（cookies を使うため Suspense 内で描画する）
export async function TaskBoardLoader() {
  const supabase = await createClient();
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertDescription>タスクを読み込めませんでした</AlertDescription>
      </Alert>
    );
  }

  return (
    <KanbanBoard
      tasks={tasks}
      createTask={createTask}
      updateTask={updateTask}
      deleteTask={deleteTask}
    />
  );
}
