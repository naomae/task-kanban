# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js 16 の注意点

- App Router（`src/app/`）を使用。`@/*` は `src/*` を指す。
- `next.config.ts` で `cacheComponents: true` が有効。データ取得・キャッシュ・動的レンダリングまわりは従来と挙動が異なるため、実装前に `node_modules/next/dist/docs/` の該当ガイドを確認すること。
- Tailwind CSS v4 は PostCSS ではなく `next.config.ts` の Turbopack ルール（`@tailwindcss/turbopack`）で読み込んでいる。`postcss.config` や `tailwind.config` を追加しない。
- `AGENTS.md` は `next dev` が自動で再生成するファイル。編集しない。
- `cacheComponents` 下では `cookies()` などリクエスト依存のデータを読むコンポーネントを `<Suspense>` の中に置く。`page.tsx` は同期のまま、データ取得は子の async Server Component（例: `TaskBoardLoader`）に分ける。
- Server Action でのデータ更新後は `next/cache` の `refresh()` で画面を更新する（`revalidatePath` ではなく）。
- `next build` が通ることも確認する（Suspense の配置ミスは `tsc` やテストでは検出できない）。

## アーキテクチャ（タスク CRUD のデータの流れ）

- 読み取り: `src/app/page.tsx` → `<Suspense>` → `src/app/TaskBoardLoader.tsx`（async Server Component。Supabase から取得）→ `src/components/KanbanBoard.tsx`（Client Component）。
- 書き込み: `src/app/actions.ts`（`"use server"`）の `createTask` / `updateTask(id, formData)` / `deleteTask(id)`。入力検証 → Supabase 更新 → `refresh()` の順で処理し、例外を投げずに `ActionResult`（`{ ok: true } | { ok: false, error }`、エラーは日本語）を返す。
- Server Actions は `TaskBoardLoader` から `KanbanBoard` に props で渡す。Client Component から直接 import しない（テストで `vi.fn()` に差し替えるため）。
- ボードはタスクをローカル state に複製しない。表示は常に props の `tasks`（サーバーの最新データ）から作り、state は編集中 ID・削除対象・エラーなど UI 状態だけにする。
- 共通の型・定数は `src/lib/tasks/types.ts`（`Task` / `TaskStatus` / `TASK_STATUSES`（列の順序と日本語ラベル）/ 文字数上限 / `ActionResult`）。ステータスを増やすときは DB の enum とこの定数の両方を変える。
- 入力検証は `src/lib/tasks/validation.ts` の `parseTaskInput(formData)` に集約する（Server Action 側で必ず通す）。上限値は DB の CHECK 制約と一致させる（タイトル 1〜100 文字、説明 1000 文字まで）。
- UI 部品: `TaskForm`（追加・編集兼用。`initialTask` があれば編集モード）、`TaskCard`（`onEdit` / `onDelete` を渡したときだけボタン表示）、`ConfirmDialog`（`role="alertdialog"`、Escape でキャンセル）。削除など取り消せない操作は `ConfirmDialog` を挟む。

## Supabase

- プロジェクト: `task-kanban`（ref `dobjvbmiyqgiyjprbzbw`）。情報の確認やスキーマ操作は Supabase MCP で行う。
- 環境変数は `.env.example` のキー（`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`）を使う。実際の値は `.env.local` にあり、読み取り禁止。キーは `sb_publishable_...` 形式（legacy の anon キーは使わない）。
- クライアントは用途で使い分ける（`@supabase/ssr`）:
  - Client Component: `@/lib/supabase/client` の `createClient()`
  - Server Component / Server Action / Route Handler: `@/lib/supabase/server` の `await createClient()`（`cookies()` を使うため async）
- サーバー起動時に `src/instrumentation.ts` が `@/lib/supabase/connection` で接続チェックを行い、失敗時のみ `console.error` でログを出す（成功時は出力しない）。`instrumentation.ts` は起動時にしか読まれないため、変更後は dev サーバーの再起動が必要。
- 認証のセッション更新用の `proxy.ts` は未導入。Auth を使う機能を作る際に追加する。
- 型は Supabase MCP の `generate_typescript_types` で `src/lib/supabase/database.types.ts` に生成している。スキーマ変更後は再生成する。
- テーブル: `tasks`（`id` / `title` / `description` / `status`（enum `task_status`: `todo` / `in_progress` / `done`）/ `created_at` / `updated_at`）。RLS は有効だが、認証導入までは anon / authenticated に全操作を許可している。
- このプロジェクトは新規テーブルに API ロールの権限が自動付与されない。テーブル作成時は `grant select, insert, update, delete ... to anon, authenticated` も行う（RLS ポリシーだけでは読み書きできず、画面に「タスクを読み込めませんでした」と出る）。
- スキーマ変更の手順: `list_tables` で現状確認 → `apply_migration`（DDL は必ずこちら。名前は snake_case）→ GRANT と RLS ポリシーを確認 → `get_advisors`（security）→ `generate_typescript_types` で型を再生成 → `types.ts` / `validation.ts` を DB 制約に合わせる。
- 関数を作るときは `set search_path = ''` を付ける（advisor の警告対象）。
- 権限の確認は `execute_sql` で `begin; set local role anon; ...; rollback;` のように anon ロールとして実行すると、アプリと同じ条件で試せる。確認用に入れたデータは必ず消す。
- Auth 導入時は `tasks` に `user_id` 列を追加し、現在の全許可ポリシーを `auth.uid()` ベースに置き換える。

## テスト（Vitest + React Testing Library）

- テストは `src/` 配下に `*.test.ts(x)` として対象ファイルと同じ場所に置く（`vitest.config.mts` の include 対象）。
- `describe` / `it` / `vi` はグローバル（import 不要）。jest-dom のマッチャーは `vitest.setup.ts` で読み込み済み。
- 単一ファイルの実行: `npx vitest run src/components/TaskCard.test.tsx`
- async な Server Component は Vitest でテストできない。E2E での検証が必要。
- Server Action のテスト（例: `src/app/actions.test.ts`）では `vi.mock("@/lib/supabase/server")` と `vi.mock("next/cache")` で外部依存だけをモックする。Supabase のクエリビルダーは `from().insert()` / `from().update().eq()` / `from().delete().eq()` の形を `vi.fn()` で組んで返す。
- Client Component のテストでは Server Actions を props の `vi.fn().mockResolvedValue({ ok: true })` で渡す。失敗系は `{ ok: false, error: "..." }` を返して表示を確認する。
- 要素は role とアクセシブルな名前で取得する。カンバンの列は `getByRole("region", { name: "未着手" })`、フォームは `getByRole("form", { name: "タスクを追加" })`（`TaskForm` の `label` prop が aria-label になる）、ダイアログは `getByRole("alertdialog")`。
- `it.each` に渡す配列の要素で型が揃わない場合は `it.each<{ ... }>([...])` のように型引数を付ける（`tsc` で落ちる）。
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