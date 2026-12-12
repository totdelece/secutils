import type { Article } from "@/lib/articles";
import { ReadingLayout } from "./ReadingLayout";

/**
 * 記事ページの共通レイアウト。
 * 2026-12 に読み物レイアウト（ReadingLayout）へ移行した。各記事の page.tsx は
 * これまでどおり <ArticleLayout article={...}> で本文を包めばよい。
 * 導入文には記事の説明文（description）が入る。記事ごとに導入文や関連記事を
 * 指定したいときは、ReadingLayout を直接使う（XSS 記事が例）。
 */
export function ArticleLayout({
  article,
  children,
}: {
  article: Article;
  children: React.ReactNode;
}) {
  return <ReadingLayout article={article}>{children}</ReadingLayout>;
}
