import type { Metadata } from "next";
import { getArticle, getArticleMetadata } from "@/lib/articles";
import { ArticleJsonLd, ArticleFaqJsonLd } from "@/lib/ld";
import { cisspFaqs } from "./faqs";

const article = getArticle("security", "cissp-guide")!;

export const metadata: Metadata = getArticleMetadata(article);

export default function ArticlePageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ArticleJsonLd slug={article.slug} />
      <ArticleFaqJsonLd faqs={[...cisspFaqs]} />
      {children}
    </>
  );
}
