# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js 16 の注意点

- App Router（`src/app/`）を使用。`@/*` は `src/*` を指す。
- `next.config.ts` で `cacheComponents: true` が有効。データ取得・キャッシュ・動的レンダリングまわりは従来と挙動が異なるため、実装前に `node_modules/next/dist/docs/` の該当ガイドを確認すること。
- Tailwind CSS v4 は PostCSS ではなく `next.config.ts` の Turbopack ルール（`@tailwindcss/turbopack`）で読み込んでいる。`postcss.config` や `tailwind.config` を追加しない。
- `AGENTS.md` は `next dev` が自動で再生成するファイル。編集しない。

## Supabase

- プロジェクト: `task-kanban`（ref `dobjvbmiyqgiyjprbzbw`）。情報の確認やスキーマ操作は Supabase MCP で行う。
- 環境変数は `.env.example` のキー（`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`）を使う。実際の値は `.env.local` にあり、読み取り禁止。キーは `sb_publishable_...` 形式（legacy の anon キーは使わない）。
- クライアントは用途で使い分ける（`@supabase/ssr`）:
  - Client Component: `@/lib/supabase/client` の `createClient()`
  - Server Component / Server Action / Route Handler: `@/lib/supabase/server` の `await createClient()`（`cookies()` を使うため async）
- サーバー起動時に `src/instrumentation.ts` が `@/lib/supabase/connection` で接続チェックを行い、失敗時のみ `console.error` でログを出す（成功時は出力しない）。`instrumentation.ts` は起動時にしか読まれないため、変更後は dev サーバーの再起動が必要。
- 認証のセッション更新用の `proxy.ts` は未導入。Auth を使う機能を作る際に追加する。
- 型生成（`generate_typescript_types`）は未導入。テーブル作成後に導入を検討する。

## テスト（Vitest + React Testing Library）

- テストは `src/` 配下に `*.test.ts(x)` として対象ファイルと同じ場所に置く（`vitest.config.mts` の include 対象）。
- `describe` / `it` / `vi` はグローバル（import 不要）。jest-dom のマッチャーは `vitest.setup.ts` で読み込み済み。
- 単一ファイルの実行: `npx vitest run src/components/TaskCard.test.tsx`
- async な Server Component は Vitest でテストできない。E2E での検証が必要。
- 変更後は `npm test`、`npx tsc --noEmit`、`npm run lint` で確認する。

## 規約

- UI の文言は日本語で書く。
- コミットメッセージは Conventional Commits 形式・日本語で書く（例: `feat: タスク削除機能を追加`）。

## コーディングルール

- 変更後は必ず`npm test`でテストが通ることを確認してください
- 変更は1つの関心事に絞り、小さい単位で行ってください
- 指示された範囲以外のコードを変更しないでください

## コーディング規約

- コンポーネントは関数コンポーネントで記述してください
- 変数名・関数名はキャメルケースで書いてください

## テストルール

- 網羅性: 正常系、異常系、境界系を検討してください
- 可読性: テスト名に条件と期待する結果を明示してください
- 保守性: 実装の内部構造ではなくユーザーから見た振る舞いをテストしてください
- 独立性: テスト間で状態を共有しないでください
- 状態遷移: 画面遷移の順方向・逆方向を検証してください
- モック方針: 外部依存のみモック化してください

## 禁止事項

- console.logを本番コードに残さないでください
- 既存のテストを削除しないでください
- any型を使用しないでください

## MCP活用ルール

- Next.js・Supabase・Vitestなどの最新仕様はContext7 MCPを使って公式ドキュメントを確認してください