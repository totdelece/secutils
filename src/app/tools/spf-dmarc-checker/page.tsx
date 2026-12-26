"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  evaluateDmarc,
  evaluateSpf,
  extractRecords,
  findDmarc,
  looksLikeDomain,
  nonSendingCheck,
  parseDmarc,
  resolveSpfTree,
  type FetchTxt,
  type Finding,
  type Severity,
  type SpfNode,
  type SpfTree,
} from "@/lib/email-auth";

const SAMPLES: { label: string; value: string }[] = [
  { label: "このサイト（secutils.jp）の設定", value: "v=spf1 -all\nv=DMARC1; p=reject;" },
  {
    label: "よくある弱い例",
    value: "v=spf1 include:_spf.example.net ip4:203.0.113.10 ptr all\nv=DMARC1; p=none; pct=50; rua=dmarc@example.com; sp=none",
  },
  {
    label: "dig の出力",
    value:
      'example.jp.\t\t300\tIN\tTXT\t"v=spf1 ip4:198.51.100.0/24 " "include:_spf.mail.example ~all"\n_dmarc.example.jp.\t300\tIN\tTXT\t"v=DMARC1; p=quarantine; rua=mailto:dmarc@example.jp"',
  },
];

const TEMPLATES = [
  {
    title: "メールを送らないドメイン",
    note: "Web サイト専用など、このドメインのアドレスからメールを送らない場合。",
    body: `ホスト名: （空欄。ドメインそのもの）  種別: TXT
v=spf1 -all

ホスト名: _dmarc  種別: TXT
v=DMARC1; p=reject;`,
  },
  {
    title: "メールを送るドメイン（まずは監視から）",
    note: "送信サービスの include は、利用しているサービスの案内に従って書き換えてください。",
    body: `ホスト名: （空欄）  種別: TXT
v=spf1 include:（送信サービスが指定する値） -all

ホスト名: _dmarc  種別: TXT
v=DMARC1; p=none; rua=mailto:（レポートを受け取るアドレス）`,
  },
];

const SEVERITY_META: Record<Severity, { label: string; className: string }> = {
  high: { label: "高", className: "bg-red-600 text-white" },
  medium: { label: "中", className: "bg-orange-500 text-white" },
  low: { label: "低", className: "bg-yellow-400 text-black" },
  info: { label: "情報", className: "bg-sky-600 text-white" },
  good: { label: "良い", className: "bg-emerald-600 text-white" },
};

function SeverityBadge({ severity }: { severity: Severity }) {
  const m = SEVERITY_META[severity];
  return <span className={`inline-block shrink-0 rounded px-2 py-0.5 text-xs font-bold ${m.className}`}>{m.label}</span>;
}

function FindingList({ findings }: { findings: Finding[] }) {
  return (
    <ul className="space-y-2">
      {findings.map((f, i) => (
        <li key={i} className="rounded border border-black/10 dark:border-white/10 px-4 py-3">
          <div className="flex items-start gap-2">
            <SeverityBadge severity={f.severity} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{f.title}</p>
              <p className="text-sm text-black/70 dark:text-white/70 mt-1">{f.detail}</p>
              {f.fix && <p className="text-sm mt-1">対策: {f.fix}</p>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function TreeView({ node, depth = 0 }: { node: SpfNode; depth?: number }) {
  const lookups = node.terms.filter((t) => t.lookup).length;
  return (
    <li>
      <div className="font-mono text-xs break-all py-0.5" style={{ paddingLeft: depth * 16 }}>
        <span className="font-bold">{node.domain}</span>
        {node.record !== null && <span className="ml-2 text-black/50 dark:text-white/50">DNS を引く項目 {lookups}</span>}
        {node.error && <span className="ml-2 font-sans text-red-600 dark:text-red-400">{node.error}</span>}
      </div>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((c, i) => (
            <TreeView key={i} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

// Cloudflare の DNS over HTTPS（JSON 形式）。送るのはドメイン名だけ
const fetchTxt: FetchTxt = async (name) => {
  try {
    const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=TXT`, {
      headers: { accept: "application/dns-json" },
    });
    if (!res.ok) return { status: "error", records: [] };
    const json = (await res.json()) as { Status: number; Answer?: { type: number; data: string }[] };
    const records = (json.Answer ?? [])
      .filter((a) => a.type === 16)
      .map((a) => [...a.data.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join("") || a.data);
    return { status: json.Status === 3 ? "nxdomain" : json.Status === 0 ? "ok" : "error", records };
  } catch {
    return { status: "error", records: [] };
  }
};

type Lookup = {
  domain: string;
  spf: string[];
  tree?: SpfTree;
  dmarc: { at: string; records: string[] } | null;
  error?: string;
};

export default function SpfDmarcCheckerPage() {
  const [input, setInput] = useState("");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [loading, setLoading] = useState(false);

  const pasted = useMemo(() => extractRecords(input), [input]);
  const domain = useMemo(() => looksLikeDomain(input), [input]);
  const useLookup = lookup !== null && lookup.domain === domain;

  const spfRecords = useMemo(() => (useLookup ? lookup.spf : pasted.spf), [useLookup, lookup, pasted]);
  const dmarcRecords = useMemo(() => (useLookup ? (lookup.dmarc?.records ?? []) : pasted.dmarc), [useLookup, lookup, pasted]);
  const hasInput = spfRecords.length > 0 || dmarcRecords.length > 0 || useLookup;

  const spfFindings = useMemo(() => {
    if (!spfRecords.length) return null;
    const f = evaluateSpf(spfRecords[0], { tree: useLookup ? lookup.tree : undefined, recordCount: spfRecords.length });
    // DMARC も分かっているときは、まとめの判定に任せる
    return dmarcRecords.length || useLookup ? f.filter((x) => x.title !== "メールを送らないドメインの書き方です") : f;
  }, [spfRecords, dmarcRecords.length, useLookup, lookup]);

  const dmarcFindings = useMemo(() => {
    if (!dmarcRecords.length) return null;
    return evaluateDmarc(dmarcRecords[0], {
      foundAt: useLookup ? lookup.dmarc?.at : undefined,
      queried: useLookup ? lookup.domain : undefined,
      recordCount: dmarcRecords.length,
    });
  }, [dmarcRecords, useLookup, lookup]);

  const summary = useMemo(() => {
    if (!useLookup && !(spfRecords.length && dmarcRecords.length)) return null;
    return nonSendingCheck(spfRecords[0] ?? null, dmarcRecords[0] ?? null);
  }, [useLookup, spfRecords, dmarcRecords]);

  const counts = useMemo(() => {
    const c: Record<Severity, number> = { high: 0, medium: 0, low: 0, info: 0, good: 0 };
    [...(spfFindings ?? []), ...(dmarcFindings ?? []), ...(summary ? [summary] : [])].forEach((f) => c[f.severity]++);
    return c;
  }, [spfFindings, dmarcFindings, summary]);

  const runLookup = async () => {
    if (!domain) return;
    setLoading(true);
    try {
      const res = await fetchTxt(domain);
      if (res.status === "error") {
        setLookup({ domain, spf: [], dmarc: null, error: "DNS の問い合わせに失敗しました。時間をおいて試すか、レコードを貼り付けてください。" });
        return;
      }
      const spf = res.records.filter((r) => /^v=spf1(\s|$)/i.test(r));
      const [tree, dmarc] = await Promise.all([
        spf.length === 1 ? resolveSpfTree(domain, fetchTxt, spf[0]) : Promise.resolve(undefined),
        findDmarc(domain, fetchTxt),
      ]);
      setLookup({ domain, spf, tree, dmarc, error: res.status === "nxdomain" ? "このドメインは DNS に存在しません。" : undefined });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">✉️ SPF / DMARC Checker</h1>
      <p className="text-sm text-black/60 dark:text-white/60 mb-8">
        メールのなりすまし対策である SPF と DMARC のレコードを判定します。レコード（dig や nslookup の出力でも可）を貼り付けるか、ドメイン名を入れて「DNS で調べる」を押してください。
        レコードの判定はブラウザ内で行い、secutils のサーバーには何も送りません。
      </p>

      <section className="mb-10">
        <label htmlFor="mail-input" className="text-sm font-medium block mb-2">
          ドメイン名、または SPF・DMARC のレコード
        </label>
        <textarea
          id="mail-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
          spellCheck={false}
          placeholder={"example.com\nまたは\nv=spf1 include:_spf.example.net -all\nv=DMARC1; p=reject; rua=mailto:dmarc@example.com"}
          className="w-full rounded border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 font-mono text-sm"
        />
        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
          <span className="text-black/50 dark:text-white/50">例を入れる:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setInput(s.value)}
              className="rounded border border-black/15 dark:border-white/15 px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setInput("")}
            className="rounded border border-black/15 dark:border-white/15 px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            クリア
          </button>
        </div>

        {domain && (
          <div className="mt-4 rounded border border-sky-500/30 bg-sky-500/10 px-4 py-3">
            <button
              type="button"
              onClick={runLookup}
              disabled={loading}
              className="rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              {loading ? "調べています…" : `${domain} を DNS で調べる`}
            </button>
            <p className="text-xs text-black/60 dark:text-white/60 mt-2">
              押すと、ドメイン名だけを Cloudflare の公開 DNS（cloudflare-dns.com）に送り、TXT レコードを取得します。secutils のサーバーには送りません。include 先もたどるため、数回〜数十回問い合わせます。
            </p>
          </div>
        )}
      </section>

      {useLookup && lookup.error && (
        <p className="mb-6 text-sm text-red-600 dark:text-red-400">{lookup.error}</p>
      )}

      {!hasInput && input.trim() && !domain && (
        <p className="mb-6 text-sm text-red-600 dark:text-red-400">
          v=spf1 で始まる SPF レコードか、v=DMARC1 で始まる DMARC レコードが見つかりませんでした。
        </p>
      )}

      {hasInput && (
        <>
          <section className="mb-8">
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
            {summary && <FindingList findings={[summary]} />}
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-1">SPF</h2>
            <p className="text-xs text-black/50 dark:text-white/50 mb-3">
              このドメインからメールを送ってよいサーバーを、受信側に伝えるレコードです。
            </p>
            {spfRecords.length ? (
              <>
                <pre className="mb-3 rounded bg-black/5 dark:bg-white/5 px-3 py-2 font-mono text-xs whitespace-pre-wrap break-all">
                  {spfRecords.join("\n")}
                </pre>
                <FindingList findings={spfFindings ?? []} />
                {useLookup && lookup.tree && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold mb-1">include のたどり先</h3>
                    <ul className="rounded border border-black/10 dark:border-white/10 px-3 py-2">
                      <TreeView node={lookup.tree.root} />
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <FindingList
                findings={[
                  useLookup
                    ? {
                        severity: "medium",
                        title: "SPF レコードがありません",
                        detail: "受信側は、このドメインから送ってよいサーバーを判断できません。メールを送らないドメインなら v=spf1 -all を置いてください。",
                      }
                    : { severity: "info", title: "SPF レコードは入力されていません", detail: "v=spf1 で始まる行を貼り付けると判定します。" },
                ]}
              />
            )}
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-1">DMARC</h2>
            <p className="text-xs text-black/50 dark:text-white/50 mb-3">
              メールの From に表示されるドメインが本物か確かめられなかったとき、受信側にどう扱ってほしいかを伝えるレコードです（_dmarc.ドメイン名 に置きます）。
            </p>
            {dmarcRecords.length ? (
              <>
                <pre className="mb-3 rounded bg-black/5 dark:bg-white/5 px-3 py-2 font-mono text-xs whitespace-pre-wrap break-all">
                  {useLookup && lookup.dmarc ? `_dmarc.${lookup.dmarc.at}  ` : ""}
                  {dmarcRecords.join("\n")}
                </pre>
                <FindingList findings={dmarcFindings ?? []} />
                <div className="overflow-x-auto rounded-lg border border-black/10 dark:border-white/10 mt-4">
                  <table className="w-full text-sm">
                    <thead className="bg-black/5 dark:bg-white/5 text-left">
                      <tr>
                        <th className="px-3 py-2 font-medium">タグ</th>
                        <th className="px-3 py-2 font-medium">値</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/10">
                      {parseDmarc(dmarcRecords[0]).map((t, i) => (
                        <tr key={i} className={t.duplicate || !t.known ? "text-red-600 dark:text-red-400" : ""}>
                          <td className="px-3 py-2 font-mono text-xs">{t.name}</td>
                          <td className="px-3 py-2 font-mono text-xs break-all">
                            {t.value}
                            {t.duplicate && <span className="ml-2 font-sans">（2回目）</span>}
                            {!t.duplicate && !t.known && <span className="ml-2 font-sans">（現在の仕様にないタグ）</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <FindingList
                findings={[
                  useLookup
                    ? {
                        severity: "high",
                        title: "DMARC レコードがありません",
                        detail: "From に表示されるドメインのなりすましについて、受信側に何も伝えていません。Gmail は、1日5,000件以上送る送信者に DMARC の設定を求めています。",
                        fix: "_dmarc に v=DMARC1; p=none; rua=mailto:… から始め、状況を確かめて reject まで強めてください。",
                      }
                    : { severity: "info", title: "DMARC レコードは入力されていません", detail: "v=DMARC1 で始まる行を貼り付けると判定します。" },
                ]}
              />
            )}
          </section>
        </>
      )}

      <section className="mb-4">
        <h2 className="text-lg font-semibold mb-2">設定の例</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {TEMPLATES.map((t) => (
            <div key={t.title} className="rounded border border-black/10 dark:border-white/10 p-4">
              <h3 className="text-sm font-semibold mb-1">{t.title}</h3>
              <p className="text-xs text-black/60 dark:text-white/60 mb-2">{t.note}</p>
              <pre className="rounded bg-black/5 dark:bg-white/5 px-3 py-2 font-mono text-xs whitespace-pre-wrap break-all">{t.body}</pre>
            </div>
          ))}
        </div>
        <p className="text-xs text-black/50 dark:text-white/50 mt-3">
          Web サイトのレスポンスヘッダーは <Link href="/tools/security-headers" className="underline">Security Headers Analyzer</Link>、CSP は{" "}
          <Link href="/tools/csp-evaluator" className="underline">CSP Evaluator</Link> で確認できます。
        </p>
      </section>
    </div>
  );
}
