"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { evaluateCsp, type Severity } from "@/lib/csp-evaluator";

const SAMPLES: { label: string; value: string }[] = [
  {
    label: "このサイト（secutils.jp）の CSP",
    value:
      "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://pagead2.googlesyndication.com https://*.googlesyndication.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://vitals.vercel-insights.com https://cloudflare-dns.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  },
  {
    label: "よくある弱い例",
    value:
      "Content-Security-Policy: script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://ajax.googleapis.com; img-src *; scirpt-src self",
  },
  {
    label: "Strict CSP の例",
    value:
      "Content-Security-Policy: script-src 'nonce-R2VuZXJhdGVkUGVyUmVxdWVzdA==' 'strict-dynamic' https: 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  },
];

const RECOMMENDED = `Content-Security-Policy:
  script-src 'nonce-{リクエストごとのランダムな値}' 'strict-dynamic' https: 'unsafe-inline';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  form-action 'self'`;

const SEVERITY_META: Record<Severity, { label: string; className: string }> = {
  high: { label: "高", className: "bg-red-600 text-white" },
  medium: { label: "中", className: "bg-orange-500 text-white" },
  low: { label: "低", className: "bg-yellow-400 text-black" },
  info: { label: "情報", className: "bg-sky-600 text-white" },
  good: { label: "良い", className: "bg-emerald-600 text-white" },
};

function SeverityBadge({ severity }: { severity: Severity }) {
  const m = SEVERITY_META[severity];
  return (
    <span className={`inline-block shrink-0 rounded px-2 py-0.5 text-xs font-bold ${m.className}`}>{m.label}</span>
  );
}

export default function CspEvaluatorPage() {
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => (input.trim() ? evaluateCsp(input) : null), [input]);
  const multi = (result?.reports.length ?? 0) > 1;

  const counts = useMemo(() => {
    const c: Record<Severity, number> = { high: 0, medium: 0, low: 0, info: 0, good: 0 };
    result?.reports.forEach((r) => r.findings.forEach((f) => c[f.severity]++));
    return c;
  }, [result]);

  const copyRecommended = async () => {
    await navigator.clipboard.writeText(RECOMMENDED);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">🛡️ CSP Evaluator</h1>
      <p className="text-sm text-black/60 dark:text-white/60 mb-8">
        Content-Security-Policy（CSP）を貼り付けると、ディレクティブごとに分解し、XSS やクリックジャッキングを防げない弱い設定を「高・中・低」で指摘します。
        ヘッダーの行、値だけ、meta タグのどれを貼っても構いません。判定はすべてブラウザ内で行い、入力した内容はサーバーに送信しません。
      </p>

      <section className="mb-10">
        <label htmlFor="csp-input" className="text-sm font-medium block mb-2">
          CSP（ヘッダー行・値・meta タグのどれでも可）
        </label>
        <textarea
          id="csp-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          spellCheck={false}
          placeholder={"Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'"}
          className="w-full rounded border border-black/15 dark:border-white/15 bg-white dark:bg-black/30 px-3 py-2 font-mono text-sm"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          <span className="text-xs text-black/50 dark:text-white/50 self-center">例を入れる:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              onClick={() => setInput(s.value)}
              className="text-xs px-3 py-1.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
            >
              {s.label}
            </button>
          ))}
          {input && (
            <button
              onClick={() => setInput("")}
              className="text-xs px-3 py-1.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
            >
              クリア
            </button>
          )}
        </div>
        <p className="text-xs text-black/50 dark:text-white/50 mt-2">
          自分のサイトの CSP は、ブラウザの開発者ツールの「ネットワーク」タブか、<code className="font-mono">curl -sI https://あなたのサイト/</code> で確認できます。
        </p>
      </section>

      {input.trim() && !result && (
        <div className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400 mb-8">
          CSP のディレクティブが見つかりませんでした。「default-src 'self'; script-src …」のような形式で貼り付けてください。
        </div>
      )}

      {result && (
        <>
          <section className="mb-6">
            <h2 className="text-lg font-semibold mb-3">判定結果</h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4">
              {(["high", "medium", "low", "info", "good"] as Severity[]).map((s) => (
                <div key={s} className="rounded border border-black/10 dark:border-white/10 px-3 py-2 text-center">
                  <div className="text-xs mb-1">
                    <SeverityBadge severity={s} />
                  </div>
                  <div className="text-xl font-bold font-mono">{counts[s]}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-black/50 dark:text-white/50">
              読み取った形式: {result.source === "meta" ? "meta タグ" : result.source === "header" ? (result.reportOnly ? "Report-Only ヘッダー" : "ヘッダー") : "値のみ"} ／ ポリシー {result.reports.length} 個
            </p>
            {multi && (
              <p className="text-sm mt-3 rounded border border-sky-500/30 bg-sky-500/10 px-4 py-3">
                CSP が {result.reports.length} 個あります（ヘッダーが複数行あるか、カンマで区切られています）。ブラウザはすべてのポリシーを同時に適用し、読み込みはすべてを満たす必要があります。あるポリシーの弱点を別のポリシーが制限している場合は「制限済み」として「情報」に下げています。
              </p>
            )}
          </section>

          {result.reports.map((report, idx) => (
            <div key={idx} className={multi ? "mb-10 rounded-lg border border-black/10 dark:border-white/10 p-4" : ""}>
              {multi && <h2 className="text-base font-semibold mb-3">ポリシー {idx + 1}</h2>}
              <section className="mb-8">
                <ul className="space-y-2">
                  {report.findings.map((f, i) => (
                    <li key={i} className="rounded border border-black/10 dark:border-white/10 px-4 py-3">
                      <div className="flex items-start gap-2">
                        <SeverityBadge severity={f.severity} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            {f.title}
                            {f.directive && (
                              <code className="ml-2 font-mono text-xs font-normal text-black/50 dark:text-white/50">{f.directive}</code>
                            )}
                          </p>
                          <p className="text-sm text-black/70 dark:text-white/70 mt-1">{f.detail}</p>
                          {f.fix && <p className="text-sm mt-1">対策: {f.fix}</p>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mb-8">
                <h3 className="text-base font-semibold mb-1">種類ごとに効いている設定</h3>
                <p className="text-xs text-black/50 dark:text-white/50 mb-3">
                  個別のディレクティブがない種類は default-src の値を引き継ぎます。ただし base-uri・form-action・frame-ancestors は引き継がないので、書かなければ制限なしです。
                </p>
                <div className="overflow-x-auto rounded-lg border border-black/10 dark:border-white/10">
                  <table className="w-full text-sm">
                    <thead className="bg-black/5 dark:bg-white/5 text-left">
                      <tr>
                        <th className="px-3 py-2 font-medium">種類</th>
                        <th className="px-3 py-2 font-medium">効いているディレクティブ</th>
                        <th className="px-3 py-2 font-medium">許可されている読み込み元</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/10">
                      {report.effective.map((r) => (
                        <tr key={r.label}>
                          <td className="px-3 py-2 whitespace-nowrap">{r.label}</td>
                          <td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
                            {r.via ? (
                              <>
                                {r.via}
                                {r.fallback && <span className="ml-1 text-black/50 dark:text-white/50">（継承）</span>}
                              </>
                            ) : (
                              <span className="text-red-600 dark:text-red-400">なし</span>
                            )}
                          </td>
                          <td className="px-3 py-2 font-mono text-xs break-all">
                            {r.via ? (
                              r.values.length ? r.values.join(" ") : "（値なし＝何も許可しない）"
                            ) : (
                              <span className="text-red-600 dark:text-red-400">制限なし</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="mb-2">
                <h3 className="text-base font-semibold mb-3">ディレクティブの一覧</h3>
                <ul className="space-y-1">
                  {report.directives.map((d, i) => (
                    <li key={i} className={`font-mono text-xs break-all ${d.duplicate || !d.known ? "text-red-600 dark:text-red-400" : ""}`}>
                      <span className="font-bold">{d.name}</span> {d.values.join(" ")}
                      {d.duplicate && <span className="ml-2 font-sans">（2回目以降のため無視）</span>}
                      {!d.duplicate && !d.known && <span className="ml-2 font-sans">（知らない名前のため無視）</span>}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          ))}
          <div className="mb-10" />
        </>
      )}

      <section className="mb-4">
        <h2 className="text-lg font-semibold mb-2">推奨するポリシー（Strict CSP）</h2>
        <p className="text-sm text-black/70 dark:text-white/70 mb-3">
          許可リストに頼らず、リクエストごとに作るランダムな nonce でスクリプトを許可する形です。web.dev が勧める形に、クリックジャッキング対策の frame-ancestors とフォームの送信先を制限する form-action を足しています。
          <code className="font-mono">https:</code> と <code className="font-mono">&apos;unsafe-inline&apos;</code> は、&apos;strict-dynamic&apos; や nonce に対応していない古いブラウザ向けの保険で、対応ブラウザでは無視されます。
        </p>
        <pre className="rounded-lg bg-black/5 dark:bg-white/5 px-4 py-3 font-mono text-xs overflow-x-auto">{RECOMMENDED}</pre>
        <div className="flex flex-wrap gap-2 mt-2">
          <button
            onClick={copyRecommended}
            className="text-xs px-3 py-1.5 rounded border border-black/10 dark:border-white/10 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition"
          >
            {copied ? "コピーしました" : "コピー"}
          </button>
          <button
            onClick={() => setInput(RECOMMENDED.replace("{リクエストごとのランダムな値}", "R2VuZXJhdGVkUGVyUmVxdWVzdA=="))}
            className="text-xs px-3 py-1.5 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
          >
            この内容で判定する
          </button>
        </div>
        <p className="text-xs text-black/50 dark:text-white/50 mt-3">
          ヘッダー全体（HSTS や X-Frame-Options など）をまとめて確認したいときは <Link href="/tools/security-headers" className="underline">Security Headers Analyzer</Link> を使ってください。
        </p>
      </section>
    </div>
  );
}
