export type SupabaseConnectionResult =
  | { ok: true; url: string }
  | { ok: false; reason: string };

type SupabaseEnv = {
  url?: string;
  publishableKey?: string;
};

// Supabase の API ゲートウェイ経由で Auth のヘルスチェックを叩き、
// URL とキーで接続できるかを確認する
export async function checkSupabaseConnection({
  url,
  publishableKey,
}: SupabaseEnv): Promise<SupabaseConnectionResult> {
  if (!url || !publishableKey) {
    return {
      ok: false,
      reason:
        "環境変数 NEXT_PUBLIC_SUPABASE_URL または NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY が未設定です",
    };
  }

  try {
    const response = await fetch(new URL("/auth/v1/health", url), {
      headers: { apikey: publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: `Supabase が HTTP ${response.status} を返しました`,
      };
    }

    return { ok: true, url };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, reason: `Supabase に到達できません: ${message}` };
  }
}
