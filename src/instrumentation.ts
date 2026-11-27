// Next.js サーバー起動時に 1 度だけ呼ばれる
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { checkSupabaseConnection } = await import(
    "@/lib/supabase/connection"
  );
  const result = await checkSupabaseConnection({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

  if (!result.ok) {
    console.error(`[Supabase] 接続失敗: ${result.reason}`);
  }
}
