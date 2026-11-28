import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "@/components/ConfirmDialog";

function renderDialog() {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      title="タスクを削除"
      message="「資料を作成する」を削除しますか？"
      confirmLabel="削除する"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { onConfirm, onCancel };
}

describe("ConfirmDialog", () => {
  it("タイトルとメッセージを持つ確認ダイアログを表示する", () => {
    renderDialog();

    const dialog = screen.getByRole("alertdialog", { name: "タスクを削除" });
    expect(dialog).toHaveTextContent("「資料を作成する」を削除しますか？");
  });

  it("表示時はキャンセルボタンにフォーカスが当たる", () => {
    renderDialog();

    expect(screen.getByRole("button", { name: "キャンセル" })).toHaveFocus();
  });

  it("確定ボタンを押すと onConfirm だけが呼ばれる", async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = renderDialog();

    await user.click(screen.getByRole("button", { name: "削除する" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("キャンセルボタンを押すと onCancel だけが呼ばれる", async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = renderDialog();

    await user.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("Escape キーを押すと onCancel が呼ばれる", async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = renderDialog();

    await user.keyboard("{Escape}");

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
