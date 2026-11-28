import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCard } from "@/components/TaskCard";

describe("TaskCard", () => {
  it("タイトルと説明を表示する", () => {
    render(<TaskCard title="資料を作成する" description="会議用のスライド" />);

    expect(
      screen.getByRole("heading", { name: "資料を作成する" }),
    ).toBeInTheDocument();
    expect(screen.getByText("会議用のスライド")).toBeInTheDocument();
  });

  it("削除ボタンを押すと onDelete が呼ばれる", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TaskCard title="資料を作成する" onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "削除" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("onDelete がなければ削除ボタンを表示しない", () => {
    render(<TaskCard title="資料を作成する" />);

    expect(screen.queryByRole("button", { name: "削除" })).not.toBeInTheDocument();
  });

  it("編集ボタンを押すと onEdit が呼ばれる", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<TaskCard title="資料を作成する" onEdit={onEdit} />);

    await user.click(screen.getByRole("button", { name: "編集" }));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("onEdit がなければ編集ボタンを表示しない", () => {
    render(<TaskCard title="資料を作成する" />);

    expect(screen.queryByRole("button", { name: "編集" })).not.toBeInTheDocument();
  });
});
