import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "@/components/TaskForm";

function formValues(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

describe("TaskForm", () => {
  it("入力して送信すると入力値が onSubmit に渡る", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("タイトル"), "資料を作成する");
    await user.type(screen.getByLabelText("説明"), "会議用");
    await user.selectOptions(screen.getByLabelText("ステータス"), "進行中");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(formValues(onSubmit.mock.calls[0][0])).toEqual({
      title: "資料を作成する",
      description: "会議用",
      status: "in_progress",
    });
  });

  it("ステータスを選ばなければ未着手で送信される", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("タイトル"), "資料");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(formValues(onSubmit.mock.calls[0][0]).status).toBe("todo");
  });

  it("送信に成功すると新規入力欄が空に戻る", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("タイトル"), "資料");
    await user.type(screen.getByLabelText("説明"), "会議用");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.getByLabelText("タイトル")).toHaveValue("");
    expect(screen.getByLabelText("説明")).toHaveValue("");
  });

  it.each([
    { name: "タイトルが空", input: "" },
    { name: "タイトルが空白のみ", input: "   " },
  ])("$name のまま送信するとエラーを表示し onSubmit を呼ばない", async ({ input }) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    if (input) await user.type(screen.getByLabelText("タイトル"), input);
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.getByRole("alert")).toHaveTextContent("タイトルを入力してください");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("タイトルは100文字までしか入力できない", async () => {
    const user = userEvent.setup();
    render(<TaskForm submitLabel="追加" onSubmit={vi.fn()} />);

    await user.click(screen.getByLabelText("タイトル"));
    await user.paste("あ".repeat(101));

    expect(screen.getByLabelText("タイトル")).toHaveValue("あ".repeat(100));
  });

  it("タイトルの文字数を入力に合わせて表示し、上限では100/100になる", async () => {
    const user = userEvent.setup();
    render(<TaskForm submitLabel="追加" onSubmit={vi.fn()} />);

    expect(screen.getByText("0/100")).toBeInTheDocument();

    await user.type(screen.getByLabelText("タイトル"), "資料");
    expect(screen.getByText("2/100")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("タイトル"));
    await user.click(screen.getByLabelText("タイトル"));
    await user.paste("あ".repeat(101));
    expect(screen.getByText("100/100")).toBeInTheDocument();
  });

  it("onSubmit がエラーを返すとエラーを表示し入力値を残す", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockResolvedValue({ ok: false, error: "タスクの追加に失敗しました" });
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("タイトル"), "資料");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.getByRole("alert")).toHaveTextContent("タスクの追加に失敗しました");
    expect(screen.getByLabelText("タイトル")).toHaveValue("資料");
  });

  it("エラー表示後に送信に成功するとエラーが消える", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    render(<TaskForm submitLabel="追加" onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "追加" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.type(screen.getByLabelText("タイトル"), "資料");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("編集時は既存の値が入った状態で表示される", () => {
    render(
      <TaskForm
        submitLabel="保存"
        initialTask={{ title: "資料", description: "会議用", status: "done" }}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("タイトル")).toHaveValue("資料");
    expect(screen.getByLabelText("説明")).toHaveValue("会議用");
    expect(screen.getByLabelText("ステータス")).toHaveValue("done");
  });

  it("キャンセルボタンを押すと onCancel が呼ばれ onSubmit は呼ばれない", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(<TaskForm submitLabel="保存" onSubmit={onSubmit} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("onCancel がなければキャンセルボタンを表示しない", () => {
    render(<TaskForm submitLabel="追加" onSubmit={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "キャンセル" })).not.toBeInTheDocument();
  });
});
