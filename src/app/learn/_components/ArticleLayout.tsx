import type { Article } from "@/lib/articles";
import { ArticleFaq, ReadingLayout } from "./ReadingLayout";

/**
 * 記事ページの共通レイアウト。
 * 2026-12 に読み物レイアウト（ReadingLayout）へ移行した。各記事の page.tsx は
 * これまでどおり <ArticleLayout article={...}> で本文を包めばよい。
 * 導入文には記事の説明文（description）が入る。記事ごとに導入文や関連記事を
 * 指定したいときは、ReadingLayout を直接使う（XSS 記事が例）。
 *
 * src/lib/faqs.ts に FAQ がある記事は、その FAQ を FAQPage の構造化データとして出力しているため、
 * 本文の末尾にも同じ FAQ を表示する。本文に自前の「よくある質問」がある記事は faqInBody を付けて二重表示を避ける。
 */
export function ArticleLayout({
  article,
  faqInBody = false,
  children,
}: {
  article: Article;
  faqInBody?: boolean;
  children: React.ReactNode;
}) {
  return (
    <ReadingLayout article={article}>
      {children}
      {!faqInBody && <ArticleFaq slug={article.slug} />}
    </ReadingLayout>
  );
}
