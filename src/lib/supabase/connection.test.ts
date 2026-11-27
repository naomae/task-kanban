import { checkSupabaseConnection } from "@/lib/supabase/connection";

const env = {
  url: "https://example.supabase.co",
  publishableKey: "sb_publishable_test",
};

describe("checkSupabaseConnection", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("Supabase が 200 を返すと接続成功になる", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkSupabaseConnection(env);

    expect(result).toEqual({ ok: true, url: env.url });
    const [requestUrl, init] = fetchMock.mock.calls[0];
    expect(String(requestUrl)).toBe("https://example.supabase.co/auth/v1/health");
    expect(init.headers).toEqual({ apikey: env.publishableKey });
  });

  it("キーが不正で 401 が返ると接続失敗になりステータスを理由に含む", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 401 })));

    const result = await checkSupabaseConnection(env);

    expect(result).toEqual({ ok: false, reason: expect.stringContaining("401") });
  });

  it("ネットワークエラーが起きると接続失敗になりエラー内容を理由に含む", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("fetch failed")));

    const result = await checkSupabaseConnection(env);

    expect(result).toEqual({
      ok: false,
      reason: expect.stringContaining("fetch failed"),
    });
  });

  it.each([
    { name: "URL が未設定", input: { ...env, url: undefined } },
    { name: "URL が空文字", input: { ...env, url: "" } },
    { name: "キーが未設定", input: { ...env, publishableKey: undefined } },
  ])("$name の場合は通信せずに接続失敗になる", async ({ input }) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkSupabaseConnection(input);

    expect(result).toEqual({ ok: false, reason: expect.stringContaining("未設定") });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
