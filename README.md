# BS2Plotter

BS2（15のビート）に基づいたプロット作成ツール。フラクタル構造で物語全体→章→シーンへズームイン可能。

## 機能

- **BS2テンプレート**: 15ビートの自動生成
- **フラクタル構造**: Diveで無限階層展開
- **Act Indicator**: 動的三幕構成バー
- **エクスポート**: JSON/Markdown形式
- **クラウド同期**: Supabaseリアルタイム保存

## セットアップ

```bash
npm install
```

### 環境変数

`.env.local` を作成:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabaseテーブル

SQL Editorで実行:

```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '新しいプロジェクト',
  root_beats JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_access" ON projects FOR ALL USING (true) WITH CHECK (true);
```

## 開発

```bash
npm run dev
```

## 技術スタック

- Next.js 16 (App Router)
- Tailwind CSS v4
- Zustand
- Supabase
