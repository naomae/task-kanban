import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "@/components/KanbanBoard";
import type { Task } from "@/lib/tasks/types";

function buildTask(overrides: Partial<Task>): Task {
  return {
    id: "task-1",
    title: "タスク",
    description: null,
    status: "todo",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const tasks: Task[] = [
  buildTask({ id: "task-1", title: "資料を作成する", description: "会議用", status: "todo" }),
  buildTask({ id: "task-2", title: "レビューする", status: "in_progress" }),
];

function renderBoard(boardTasks: Task[] = tasks) {
  const actions = {
    createTask: vi.fn().mockResolvedValue({ ok: true }),
    updateTask: vi.fn().mockResolvedValue({ ok: true }),
    deleteTask: vi.fn().mockResolvedValue({ ok: true }),
  };
  render(<KanbanBoard tasks={boardTasks} {...actions} />);
  return actions;
}

function column(name: string) {
  return screen.getByRole("region", { name });
}

describe("KanbanBoard", () => {
  describe("一覧表示", () => {
    it("タスクをステータスごとの列に表示する", () => {
      renderBoard();

      expect(
        within(column("未着手")).getByRole("heading", { name: "資料を作成する" }),
      ).toBeInTheDocument();
      expect(
        within(column("進行中")).getByRole("heading", { name: "レビューする" }),
      ).toBeInTheDocument();
      expect(within(column("完了")).getByText("タスクはありません")).toBeInTheDocument();
    });

    it("各列にその列のタスク件数を表示し、タスクがない列は0件と表示する", () => {
      renderBoard();

      expect(within(column("未着手")).getByText("1件")).toBeInTheDocument();
      expect(within(column("進行中")).getByText("1件")).toBeInTheDocument();
      expect(within(column("完了")).getByText("0件")).toBeInTheDocument();
    });

    it("タスクが1件もなければすべての列に空メッセージを表示する", () => {
      renderBoard([]);

      expect(screen.getAllByText("タスクはありません")).toHaveLength(3);
    });
  });

  describe("追加", () => {
    it("フォームから追加すると createTask に入力値が渡る", async () => {
      const user = userEvent.setup();
      const { createTask } = renderBoard();
      const form = screen.getByRole("form", { name: "タスクを追加" });

      await user.type(within(form).getByLabelText("タイトル"), "新しいタスク");
      await user.click(within(form).getByRole("button", { name: "追加" }));

      expect(createTask).toHaveBeenCalledTimes(1);
      expect(createTask.mock.calls[0][0].get("title")).toBe("新しいタスク");
    });
  });

  describe("編集", () => {
    it("編集ボタンで編集フォームに切り替わり、キャンセルでカード表示に戻る", async () => {
      const user = userEvent.setup();
      renderBoard();
      const todo = column("未着手");

      await user.click(within(todo).getByRole("button", { name: "編集" }));

      const editForm = within(todo).getByRole("form", { name: "タスクを編集" });
      expect(within(editForm).getByLabelText("タイトル")).toHaveValue("資料を作成する");
      expect(
        within(todo).queryByRole("heading", { name: "資料を作成する" }),
      ).not.toBeInTheDocument();

      await user.click(within(editForm).getByRole("button", { name: "キャンセル" }));

      expect(within(todo).queryByRole("form", { name: "タスクを編集" })).not.toBeInTheDocument();
      expect(
        within(todo).getByRole("heading", { name: "資料を作成する" }),
      ).toBeInTheDocument();
    });

    it("保存すると updateTask に ID と入力値が渡り、成功後はカード表示に戻る", async () => {
      const user = userEvent.setup();
      const { updateTask } = renderBoard();
      const todo = column("未着手");

      await user.click(within(todo).getByRole("button", { name: "編集" }));
      const editForm = within(todo).getByRole("form", { name: "タスクを編集" });
      const titleInput = within(editForm).getByLabelText("タイトル");
      await user.clear(titleInput);
      await user.type(titleInput, "資料を修正する");
      await user.selectOptions(within(editForm).getByLabelText("ステータス"), "完了");
      await user.click(within(editForm).getByRole("button", { name: "保存" }));

      expect(updateTask).toHaveBeenCalledTimes(1);
      const [id, formData] = updateTask.mock.calls[0];
      expect(id).toBe("task-1");
      expect(formData.get("title")).toBe("資料を修正する");
      expect(formData.get("status")).toBe("done");
      expect(screen.queryByRole("form", { name: "タスクを編集" })).not.toBeInTheDocument();
    });

    it("保存に失敗すると編集フォームのままエラーを表示する", async () => {
      const user = userEvent.setup();
      const { updateTask } = renderBoard();
      updateTask.mockResolvedValue({ ok: false, error: "タスクの更新に失敗しました" });
      const todo = column("未着手");

      await user.click(within(todo).getByRole("button", { name: "編集" }));
      await user.click(within(todo).getByRole("button", { name: "保存" }));

      const editForm = within(todo).getByRole("form", { name: "タスクを編集" });
      expect(within(editForm).getByRole("alert")).toHaveTextContent(
        "タスクの更新に失敗しました",
      );
    });
  });

  describe("削除", () => {
    it("削除ボタンを押すと確認ダイアログを表示し、まだ削除しない", async () => {
      const user = userEvent.setup();
      const { deleteTask } = renderBoard();

      await user.click(within(column("未着手")).getByRole("button", { name: "削除" }));

      expect(screen.getByRole("alertdialog")).toHaveTextContent(
        "「資料を作成する」を削除しますか？",
      );
      expect(deleteTask).not.toHaveBeenCalled();
    });

    it("確認ダイアログでキャンセルするとダイアログが閉じ、削除されない", async () => {
      const user = userEvent.setup();
      const { deleteTask } = renderBoard();

      await user.click(within(column("未着手")).getByRole("button", { name: "削除" }));
      await user.click(screen.getByRole("button", { name: "キャンセル" }));

      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      expect(deleteTask).not.toHaveBeenCalled();
    });

    it("キャンセル後に再度削除して確定すると deleteTask に ID が渡りダイアログが閉じる", async () => {
      const user = userEvent.setup();
      const { deleteTask } = renderBoard();
      const deleteButton = within(column("未着手")).getByRole("button", { name: "削除" });

      await user.click(deleteButton);
      await user.click(screen.getByRole("button", { name: "キャンセル" }));
      await user.click(deleteButton);
      await user.click(screen.getByRole("button", { name: "削除する" }));

      expect(deleteTask).toHaveBeenCalledTimes(1);
      expect(deleteTask).toHaveBeenCalledWith("task-1");
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });

    it("削除に失敗するとエラーメッセージを表示する", async () => {
      const user = userEvent.setup();
      const { deleteTask } = renderBoard();
      deleteTask.mockResolvedValue({ ok: false, error: "タスクの削除に失敗しました" });

      await user.click(within(column("未着手")).getByRole("button", { name: "削除" }));
      await user.click(screen.getByRole("button", { name: "削除する" }));

      expect(screen.getByRole("alert")).toHaveTextContent("タスクの削除に失敗しました");
    });
  });
});
