import { Suspense } from "react";
import { TaskBoardLoader } from "@/app/TaskBoardLoader";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">タスクカンバン</h1>
      <Suspense fallback={<p>読み込み中…</p>}>
        <TaskBoardLoader />
      </Suspense>
    </main>
  );
}
