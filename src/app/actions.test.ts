import { createTask, deleteTask, updateTask } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { refresh } from "next/cache";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));

type DbResult = { error: { message: string } | null };

// Supabase のクエリビルダーを最低限まねたモック
function mockSupabase(result: DbResult) {
  const eq = vi.fn().mockResolvedValue(result);
  const insert = vi.fn().mockResolvedValue(result);
  const update = vi.fn().mockReturnValue({ eq });
  const remove = vi.fn().mockReturnValue({ eq });
  const from = vi.fn().mockReturnValue({ insert, update, delete: remove });
  vi.mocked(createClient).mockResolvedValue(
    { from } as unknown as Awaited<ReturnType<typeof createClient>>,
  );
  return { from, insert, update, remove, eq };
}

function toFormData(values: Record<string, string>) {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => formData.set(key, value));
  return formData;
}

const dbError = { message: "db error" };

describe("createTask", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("入力が正しければ tasks に追加して画面を更新する", async () => {
    const db = mockSupabase({ error: null });

    const result = await createTask(toFormData({ title: "資料", status: "todo" }));

    expect(result).toEqual({ ok: true });
    expect(db.from).toHaveBeenCalledWith("tasks");
    expect(db.insert).toHaveBeenCalledWith({
      title: "資料",
      description: null,
      status: "todo",
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("入力が不正ならば DB にアクセスせずエラーを返す", async () => {
    const db = mockSupabase({ error: null });

    const result = await createTask(toFormData({ title: "" }));

    expect(result).toEqual({ ok: false, error: "タイトルを入力してください" });
    expect(db.from).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("DB エラーが起きると追加失敗のエラーを返し画面を更新しない", async () => {
    mockSupabase({ error: dbError });

    const result = await createTask(toFormData({ title: "資料" }));

    expect(result).toEqual({ ok: false, error: "タスクの追加に失敗しました" });
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("updateTask", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("入力が正しければ指定 ID のタスクを更新して画面を更新する", async () => {
    const db = mockSupabase({ error: null });

    const result = await updateTask(
      "task-1",
      toFormData({ title: "資料", description: "説明", status: "done" }),
    );

    expect(result).toEqual({ ok: true });
    expect(db.update).toHaveBeenCalledWith({
      title: "資料",
      description: "説明",
      status: "done",
    });
    expect(db.eq).toHaveBeenCalledWith("id", "task-1");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("ID が空ならば DB にアクセスせずエラーを返す", async () => {
    const db = mockSupabase({ error: null });

    const result = await updateTask("", toFormData({ title: "資料" }));

    expect(result).toEqual({ ok: false, error: "タスクが指定されていません" });
    expect(db.from).not.toHaveBeenCalled();
  });

  it("入力が不正ならば DB にアクセスせずエラーを返す", async () => {
    const db = mockSupabase({ error: null });

    const result = await updateTask("task-1", toFormData({ title: " " }));

    expect(result).toEqual({ ok: false, error: "タイトルを入力してください" });
    expect(db.from).not.toHaveBeenCalled();
  });

  it("DB エラーが起きると更新失敗のエラーを返す", async () => {
    mockSupabase({ error: dbError });

    const result = await updateTask("task-1", toFormData({ title: "資料" }));

    expect(result).toEqual({ ok: false, error: "タスクの更新に失敗しました" });
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("deleteTask", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("指定 ID のタスクを削除して画面を更新する", async () => {
    const db = mockSupabase({ error: null });

    const result = await deleteTask("task-1");

    expect(result).toEqual({ ok: true });
    expect(db.remove).toHaveBeenCalledTimes(1);
    expect(db.eq).toHaveBeenCalledWith("id", "task-1");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("ID が空ならば DB にアクセスせずエラーを返す", async () => {
    const db = mockSupabase({ error: null });

    const result = await deleteTask("");

    expect(result).toEqual({ ok: false, error: "タスクが指定されていません" });
    expect(db.from).not.toHaveBeenCalled();
  });

  it("DB エラーが起きると削除失敗のエラーを返す", async () => {
    mockSupabase({ error: dbError });

    const result = await deleteTask("task-1");

    expect(result).toEqual({ ok: false, error: "タスクの削除に失敗しました" });
    expect(refresh).not.toHaveBeenCalled();
  });
});
