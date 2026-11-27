import { parseTaskInput } from "@/lib/tasks/validation";

function toFormData(values: Record<string, string>) {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => formData.set(key, value));
  return formData;
}

describe("parseTaskInput", () => {
  it("前後の空白を除いたタイトル・説明・ステータスを返す", () => {
    const result = parseTaskInput(
      toFormData({ title: "  資料を作成する ", description: " 会議用 ", status: "in_progress" }),
    );

    expect(result).toEqual({
      ok: true,
      data: { title: "資料を作成する", description: "会議用", status: "in_progress" },
    });
  });

  it("説明が空ならば null、ステータス未指定ならば todo になる", () => {
    const result = parseTaskInput(toFormData({ title: "資料", description: "  " }));

    expect(result).toEqual({
      ok: true,
      data: { title: "資料", description: null, status: "todo" },
    });
  });

  it.each<{ name: string; values: Record<string, string> }>([
    { name: "タイトルが未指定", values: {} },
    { name: "タイトルが空文字", values: { title: "" } },
    { name: "タイトルが空白のみ", values: { title: "   " } },
  ])("$name の場合はタイトル必須のエラーになる", ({ values }) => {
    const result = parseTaskInput(toFormData(values));

    expect(result).toEqual({ ok: false, error: "タイトルを入力してください" });
  });

  it("タイトルが100文字ちょうどならば受け付ける", () => {
    const result = parseTaskInput(toFormData({ title: "あ".repeat(100) }));

    expect(result.ok).toBe(true);
  });

  it("タイトルが101文字ならばエラーになる", () => {
    const result = parseTaskInput(toFormData({ title: "あ".repeat(101) }));

    expect(result).toEqual({
      ok: false,
      error: "タイトルは100文字以内で入力してください",
    });
  });

  it("説明が1000文字ちょうどならば受け付ける", () => {
    const result = parseTaskInput(
      toFormData({ title: "資料", description: "あ".repeat(1000) }),
    );

    expect(result.ok).toBe(true);
  });

  it("説明が1001文字ならばエラーになる", () => {
    const result = parseTaskInput(
      toFormData({ title: "資料", description: "あ".repeat(1001) }),
    );

    expect(result).toEqual({
      ok: false,
      error: "説明は1000文字以内で入力してください",
    });
  });

  it("存在しないステータスならばエラーになる", () => {
    const result = parseTaskInput(toFormData({ title: "資料", status: "archived" }));

    expect(result).toEqual({ ok: false, error: "ステータスが不正です" });
  });
});
