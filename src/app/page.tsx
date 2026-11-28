import { KanbanSquare } from "lucide-react";
import { Suspense } from "react";
import { TaskBoardLoader } from "@/app/TaskBoardLoader";
import { Skeleton } from "@/components/ui/skeleton";

function BoardSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
      <p className="sr-only">読み込み中…</p>
      <Skeleton className="h-80 rounded-xl" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-48 rounded-xl md:h-96" />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-6 py-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <KanbanSquare className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-heading text-lg leading-tight font-semibold">タスクカンバン</h1>
            <p className="text-sm text-muted-foreground">タスクをステータスごとに管理します</p>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col p-6">
        <Suspense fallback={<BoardSkeleton />}>
          <TaskBoardLoader />
        </Suspense>
      </main>
    </div>
  );
}
