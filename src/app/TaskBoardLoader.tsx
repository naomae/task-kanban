import { createTask, deleteTask, updateTask } from "@/app/actions";
import { KanbanBoard } from "@/components/KanbanBoard";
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
      <p role="alert" className="text-red-600">
        タスクを読み込めませんでした
      </p>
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
