import Link from "next/link";
import {
  type Article,
  type ArticleCategory,
  getRelatedArticles,
  indexedArticles,
} from "@/lib/articles";
import { author, disclaimerText } from "@/lib/author";
import { articleFaqs } from "@/lib/faqs";
import { tools } from "@/lib/tools";
import { ArticleTocDesktop, ArticleTocMobile } from "./ArticleToc";

/* ------------------------------------------------------------------ *
 * 記事ページのレイアウト。装飾（グロー・英語ラベル・サイドパネル）を外し、
 * 本文の読みやすさを優先する。スタイルは globals.css の `.reading-*`。
 * 全記事が ArticleLayout 経由でこれを使う。書き直した記事は直接使い、
 * lede（導入文）・related（関連記事）と本文用の部品を指定する。
 * ------------------------------------------------------------------ */

const categoryLabelJa: Record<ArticleCategory, string> = {
  security: "セキュリティ",
  network: "ネットワーク",
};

export function ReadingLayout({
  article,
  lede,
  related,
  children,
}: {
  article: Article;
  /** タイトル直下の導入文（この記事が誰の何に答えるか）。未指定なら記事の説明文を使う */
  lede?: React.ReactNode;
  /** 「あわせて読みたい」に出す記事の slug（読む順に並べる）。未指定なら自動で選ぶ */
  related?: string[];
  children: React.ReactNode;
}) {
  const relatedTools = (article.relatedTools ?? [])
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  // ツール経由の関連記事を優先し、同カテゴリの新しい記事で 4 件まで埋める（noindex は出さない）
  const relatedByTool = (article.relatedTools ?? [])
    .flatMap((toolSlug) => getRelatedArticles(toolSlug))
    .filter((item) => item.slug !== article.slug)
    .filter(
      (item, index, array) =>
        array.findIndex((candidate) => candidate.slug === item.slug) === index,
    );
  const sameCategory = indexedArticles
    .filter(
      (item) =>
        item.category === article.category &&
        item.slug !== article.slug &&
        !relatedByTool.some((r) => r.slug === item.slug),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const curated = (related ?? [])
    .map((slug) => indexedArticles.find((item) => item.slug === slug))
    .filter((item): item is Article => Boolean(item));
  const relatedArticles =
    curated.length > 0 ? curated : [...relatedByTool, ...sameCategory].slice(0, 4);

  const categoryLabel = categoryLabelJa[article.category];

  return (
    <div className="reading-stage">
      <div className="mx-auto grid grid-cols-[minmax(0,42.5rem)] justify-center gap-16 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:grid-cols-[minmax(0,42.5rem)_13.75rem]">
        <div className="reading-main min-w-0">
          <nav aria-label="パンくず" className="reading-breadcrumb">
            <Link href="/">ホーム</Link>
            <span aria-hidden="true">/</span>
            <Link href="/learn">解説記事</Link>
            <span aria-hidden="true">/</span>
            <span>{categoryLabel}</span>
          </nav>

          <header className="reading-header">
            <h1>{article.title}</h1>
            <div className="reading-lede">{lede ?? <p>{article.description}</p>}</div>
            <p className="reading-meta">
              <span>
                文・
                <Link href={author.profilePath}>{author.handle}</Link>
              </span>
              <span>
                公開 <time dateTime={article.date}>{formatDate(article.date)}</time>
              </span>
              {article.updated && article.updated !== article.date && (
                <span>
                  更新 <time dateTime={article.updated}>{formatDate(article.updated)}</time>
                </span>
              )}
              <span>約{article.readingMinutes}分で読めます</span>
            </p>
          </header>

          {article.affiliate && (
            <aside role="note" aria-label="広告表記" className="reading-note">
              <p className="reading-aside-label">広告表記</p>
              <p>
                この記事には広告リンクが含まれます。リンク経由で申し込みがあった場合、当サイトに紹介料が支払われることがあります。比較内容は編集判断に基づき、価格やキャンペーンは記事執筆時点の情報です。
              </p>
            </aside>
          )}

          <article className="reading-prose">{children}</article>

          <footer className="reading-footer">
            <section className="reading-author" aria-label="この記事を書いた人">
              <p>
                <span className="reading-footer-label">文</span>
                <Link href={author.profilePath}>{author.handle}</Link>
                <span className="reading-author-role">{author.role}</span>
              </p>
              <p>
                記事の内容は、参考資料に挙げた一次情報と、本文に日付を書いた手元での確認に基づいています。誤りに気づいたら
                <Link href="/contact">問い合わせページ</Link>
                からお知らせください。編集方針は
                <Link href="/about">運営者について</Link>
                にまとめています。
              </p>
              <p className="reading-disclaimer">{disclaimerText}</p>
            </section>

            {relatedTools.length > 0 && (
              <section aria-labelledby="reading-tools-heading">
                <h2 id="reading-tools-heading" className="reading-footer-heading">
                  この記事で使ったツール
                </h2>
                <ul className="reading-link-list">
                  {relatedTools.map((tool) => (
                    <li key={tool.slug}>
                      <Link href={`/tools/${tool.slug}`}>{tool.title}</Link>
                      <span>{tool.description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {relatedArticles.length > 0 && (
              <section aria-labelledby="reading-related-heading">
                <h2 id="reading-related-heading" className="reading-footer-heading">
                  あわせて読みたい
                </h2>
                <ul className="reading-link-list">
                  {relatedArticles.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/learn/${item.category}/${item.slug}`}>
                        {item.title}
                      </Link>
                      <span>{item.description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <p>
              <Link href="/learn" className="reading-back">
                ← 解説記事の一覧へ
              </Link>
            </p>
          </footer>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <ArticleTocDesktop plain rootSelector=".reading-prose" includeH3={false} />
          </div>
        </aside>
      </div>

      <ArticleTocMobile numbered rootSelector=".reading-prose" includeH3={false} />
    </div>
  );
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

/* ---------------- 本文で使う部品 ---------------- */

/** 記事冒頭の「要点」。結論を先に示す */
export function KeyPoints({ children }: { children: React.ReactNode }) {
  return (
    <section className="reading-keypoints" aria-label="この記事の要点">
      <p className="reading-keypoints-title">要点</p>
      <ol>{children}</ol>
    </section>
  );
}

/** ラベル付きコードブロック。tone で「危険な例 / 安全な例」を区別する */
export function Code({
  label,
  tone,
  children,
}: {
  label: string;
  tone?: "bad" | "good";
  children: string;
}) {
  return (
    <figure className={`reading-code${tone ? ` reading-code--${tone}` : ""}`}>
      <figcaption>
        {tone === "bad" && <span className="reading-code-tone">✕ 危険</span>}
        {tone === "good" && <span className="reading-code-tone">○ 安全</span>}
        <span>{label}</span>
      </figcaption>
      <pre>
        <code>{children}</code>
      </pre>
    </figure>
  );
}

/** 図版。番号付きキャプションで本文から参照できるようにする */
export function Figure({
  caption,
  children,
}: {
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className="reading-figure">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** 本文の流れの中に置く「ツールで試す」欄 */
export function TryTool({
  toolSlug,
  title,
  children,
}: {
  toolSlug: string;
  title: string;
  children: React.ReactNode;
}) {
  const tool = tools.find((t) => t.slug === toolSlug);
  return (
    <aside className="reading-try" aria-label={`ツールで試す: ${title}`}>
      <p className="reading-aside-label">ツールで試す</p>
      <p className="reading-try-title">{title}</p>
      {children}
      {tool && (
        <p className="reading-try-link">
          <Link href={`/tools/${tool.slug}`}>{tool.title} を開く →</Link>
          <span>入力はブラウザの中だけで処理され、サーバーには送られません。</span>
        </p>
      )}
    </aside>
  );
}

/** 運営者が secutils を作る中で経験したこと（ヒアリングに基づく事実のみ） */
export function OperatorNote({ children }: { children: React.ReactNode }) {
  return (
    <aside className="reading-note" aria-label="運営メモ">
      <p className="reading-aside-label">運営メモ ── secutils を作りながら</p>
      {children}
    </aside>
  );
}

/** 本文中の検証結果（いつ・何で確かめたかを必ず書く） */
export function Verified({
  when,
  env,
  children,
}: {
  when: string;
  env: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="reading-verified" aria-label="確認した結果">
      <p className="reading-aside-label">
        確認した結果（{when}・{env}）
      </p>
      {children}
    </aside>
  );
}

/** 実装前後に見直すチェックリスト */
export function Checklist({ children }: { children: React.ReactNode }) {
  return <ul className="reading-checklist">{children}</ul>;
}

/** 参考資料。実在を確認した一次情報だけを載せる */
export function Sources({
  items,
}: {
  items: { title: string; publisher: string; url: string; note?: string }[];
}) {
  return (
    <ol className="reading-sources">
      {items.map((item) => (
        <li key={item.url}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title}
          </a>
          <span>
            {item.publisher}
            {item.note ? `（${item.note}）` : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * 記事の「よくある質問」を本文に表示する。
 * src/lib/faqs.ts の内容は ArticleJsonLd が FAQPage の構造化データとしても出力するため、
 * 同じデータをページ上に表示して、構造化データと表示内容を一致させる。
 */
export function ArticleFaq({ slug }: { slug: string }) {
  const faqs = articleFaqs[slug];
  if (!faqs || faqs.length === 0) return null;
  return (
    <>
      <h2>よくある質問</h2>
      {faqs.map((faq) => (
        <section key={faq.q}>
          <h3>{faq.q}</h3>
          <p>{faq.a}</p>
        </section>
      ))}
    </>
  );
}
