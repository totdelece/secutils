// CSP（Content-Security-Policy）をディレクティブ単位で解析し、弱い設定を指摘する。
// 判定の根拠: W3C Content Security Policy Level 3 と web.dev「Mitigate cross-site scripting (XSS) with a strict CSP」。
// ブラウザ内だけで動く純粋な関数として書き、UI から切り離してテストできるようにしている。

export type Severity = "high" | "medium" | "low" | "info" | "good";

export type Finding = {
  severity: Severity;
  key?: string; // 複数ポリシーの突き合わせ用の分類
  directive?: string;
  title: string;
  detail: string;
  fix?: string;
};

export type Directive = {
  name: string;
  values: string[];
  duplicate: boolean;
  known: boolean;
};

export type EffectiveRow = {
  label: string;
  via: string | null; // 実際に効いているディレクティブ名。null は制限なし
  values: string[];
  fallback: boolean; // default-src などからの継承か
  noFallback?: boolean; // default-src を継承しない種類
};

export type CspReport = {
  directives: Directive[];
  findings: Finding[];
  effective: EffectiveRow[];
};

export type CspSource = "header" | "meta" | "value";

export type CspResult = {
  source: CspSource;
  reportOnly: boolean;
  reports: CspReport[]; // ポリシーごとの結果（複数のヘッダーやカンマ区切りは別々のポリシー）
};

const FETCH_DIRECTIVES = [
  "default-src",
  "script-src",
  "script-src-elem",
  "script-src-attr",
  "style-src",
  "style-src-elem",
  "style-src-attr",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "object-src",
  "frame-src",
  "child-src",
  "worker-src",
  "manifest-src",
  "fenced-frame-src",
];

const OTHER_DIRECTIVES = [
  "base-uri",
  "form-action",
  "frame-ancestors",
  "sandbox",
  "report-uri",
  "report-to",
  "upgrade-insecure-requests",
  "require-trusted-types-for",
  "trusted-types",
  "webrtc",
];

const KNOWN = new Set([...FETCH_DIRECTIVES, ...OTHER_DIRECTIVES]);

const DEPRECATED: Record<string, string> = {
  "block-all-mixed-content": "廃止予定です。upgrade-insecure-requests を使ってください。",
  "plugin-types": "仕様から削除され、ブラウザも対応を終えています。object-src 'none' でプラグインを止めてください。",
  "prefetch-src": "仕様から削除されました。",
  "navigate-to": "仕様から削除され、どのブラウザも実装していません。",
  referrer: "仕様から削除されました。Referrer-Policy ヘッダーを使ってください。",
  "reflected-xss": "仕様から削除されました。",
  "disown-opener": "仕様から削除されました。",
  "require-sri-for": "どのブラウザも既定では対応していません。",
};

const KEYWORDS = [
  "self",
  "none",
  "unsafe-inline",
  "unsafe-eval",
  "strict-dynamic",
  "unsafe-hashes",
  "report-sample",
  "wasm-unsafe-eval",
  "unsafe-allow-redirects",
];

// 誰でもファイルを置ける、または任意のライブラリ（古い AngularJS など）を配信している配信元。
// 許可リストに入れると、CSP があってもスクリプトを差し込まれる余地が大きい。
const RISKY_HOSTS: { pattern: RegExp; reason: string }[] = [
  { pattern: /(^|\.)unpkg\.com$/, reason: "npm に公開された任意のパッケージを配信します" },
  { pattern: /(^|\.)cdn\.jsdelivr\.net$/, reason: "npm や GitHub 上の任意のファイルを配信します" },
  { pattern: /(^|\.)cdnjs\.cloudflare\.com$/, reason: "古いバージョンを含む多数のライブラリを配信しています" },
  { pattern: /(^|\.)ajax\.googleapis\.com$/, reason: "古いバージョンの AngularJS などを配信しています" },
  { pattern: /^\*\.googleapis\.com$/, reason: "多数の Google のサービスを丸ごと許可します" },
  { pattern: /(^|\.)raw\.githubusercontent\.com$/, reason: "GitHub 上の任意のファイルを配信します" },
  { pattern: /^\*\.github\.io$/, reason: "誰でも GitHub Pages を作れます" },
  { pattern: /^\*\.(vercel\.app|netlify\.app|herokuapp\.com|firebaseapp\.com|web\.app|appspot\.com|pages\.dev|workers\.dev)$/, reason: "誰でもこのドメインの下にサイトを作れます" },
  { pattern: /^\*\.(amazonaws\.com|cloudfront\.net|azureedge\.net|blob\.core\.windows\.net|storage\.googleapis\.com)$/, reason: "誰でもこのドメインの下にファイルを置けます" },
];

function stripQuotes(v: string): string {
  return v.replace(/^'|'$/g, "");
}

function hostOf(source: string): string | null {
  // https://cdn.example.com/path → cdn.example.com、*.example.com → *.example.com
  if (source.startsWith("'")) return null;
  if (KEYWORDS.includes(source) || /^(nonce|sha256|sha384|sha512)-/.test(source)) return null; // 引用符のないキーワード（別途指摘）
  if (/^[a-z][a-z0-9+.-]*:$/i.test(source)) return null; // scheme-source
  const m = source.match(/^(?:[a-z][a-z0-9+.-]*:\/\/)?([^/:]+)/i);
  return m ? m[1].toLowerCase() : null;
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

function closestKnown(name: string): string | null {
  let best: string | null = null;
  let bestD = 3;
  for (const k of KNOWN) {
    const d = levenshtein(name, k);
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best;
}

function nonceBits(value: string): number {
  const b64 = stripQuotes(value).slice("nonce-".length).replace(/=+$/, "");
  return Math.floor((b64.length * 6) / 8) * 8;
}

/** 入力（ヘッダー行・meta タグ・値だけ・ヘッダー一式）から CSP の値を取り出す */
export function extractPolicy(input: string): { value: string; source: CspSource; reportOnly: boolean } {
  const text = input.trim();
  const meta = text.match(/<meta[^>]*http-equiv\s*=\s*["']?content-security-policy[^>]*>/i);
  if (meta) {
    const content = meta[0].match(/content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i);
    return { value: content ? (content[1] ?? content[2] ?? "") : "", source: "meta", reportOnly: false };
  }
  const lines = text.split(/\r?\n/);
  // ヘッダー行を集める。CSP ヘッダーが複数行あれば、それぞれ別のポリシーとして全部適用される
  const collect = (re: RegExp) => {
    const values: string[] = [];
    lines.forEach((l, idx) => {
      if (!re.test(l)) return;
      // 次のヘッダー行（「名前:」で始まる行）までを、折り返された値として連結する
      const parts = [l.replace(/^[^:]*:/, "")];
      for (let i = idx + 1; i < lines.length && !/^[A-Za-z0-9-]+\s*:/.test(lines[i]); i++) parts.push(lines[i]);
      values.push(parts.join(" ").trim());
    });
    return values;
  };
  const enforced = collect(/^\s*content-security-policy\s*:/i);
  if (enforced.length) return { value: enforced.join(", "), source: "header", reportOnly: false };
  const reportOnlyValues = collect(/^\s*content-security-policy-report-only\s*:/i);
  if (reportOnlyValues.length) return { value: reportOnlyValues.join(", "), source: "header", reportOnly: true };
  return { value: lines.join(" ").trim(), source: "value", reportOnly: false };
}

function parsePolicy(value: string): Directive[] {
  const seen = new Set<string>();
  const out: Directive[] = [];
  for (const part of value.split(";")) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const name = tokens[0].toLowerCase();
    const duplicate = seen.has(name);
    seen.add(name);
    out.push({ name, values: tokens.slice(1), duplicate, known: KNOWN.has(name) });
  }
  return out;
}

export function evaluateCsp(input: string): CspResult | null {
  const { value, source, reportOnly } = extractPolicy(input);
  if (!value) return null;
  // カンマは複数のポリシーの区切り。ブラウザはすべてを同時に適用する
  const reports = value
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => evaluatePolicy(p, source, reportOnly, input))
    .filter((r): r is CspReport => r !== null);
  if (reports.length === 0) return null;
  if (reports.length > 1) reconcile(reports);
  return { source, reportOnly, reports };
}

// 複数のポリシーは同時に適用され、読み込みはすべてのポリシーを満たす必要がある。
// あるポリシーの弱点でも、別のポリシーがその点を制限していれば実際には防げているので、「情報」に下げる。
const SCRIPT_KEYS = new Set(["script-none", "script-inline", "script-eval", "script-broad", "script-host", "script-allowlist"]);
function restricts(r: CspReport, key: string): boolean {
  if (r.findings.some((f) => f.key === key)) return false;
  const defines = (n: string) => r.directives.some((d) => !d.duplicate && d.name === n);
  if (SCRIPT_KEYS.has(key)) return defines("script-src") || defines("default-src");
  if (key === "object") return r.findings.some((f) => f.severity === "good" && f.title.startsWith("object-src"));
  if (key === "style-inline") return defines("style-src") || defines("default-src");
  return defines(key);
}
function reconcile(reports: CspReport[]) {
  reports.forEach((r, i) => {
    r.findings = r.findings.map((f) => {
      if (!f.key || f.severity === "good" || f.severity === "info") return f;
      const coveredBy = reports.findIndex((o, j) => j !== i && restricts(o, f.key!));
      if (coveredBy < 0) return f;
      return {
        ...f,
        severity: "info" as Severity,
        title: `${f.title}（ポリシー ${coveredBy + 1} で制限済み）`,
        detail: `${f.detail} ただし、ポリシー ${coveredBy + 1} がこの点を制限しているため、実際には防げています。複数のポリシーは同時に適用され、すべてを満たさないと読み込めません。`,
        fix: undefined,
      };
    });
    const order: Record<Severity, number> = { high: 0, medium: 1, low: 2, info: 3, good: 4 };
    r.findings.sort((a, b) => order[a.severity] - order[b.severity]);
  });
  // 同じ指摘が複数のポリシーに出る場合は、最初のポリシーにだけ残す
  const seen = new Set<string>();
  reports.forEach((r) => {
    r.findings = r.findings.filter((f) => {
      if (f.severity === "good") return true;
      const k = `${f.severity}|${f.title}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  });
}

function evaluatePolicy(policy: string, source: CspSource, reportOnly: boolean, input: string): CspReport | null {
  const directives = parsePolicy(policy);
  if (directives.length === 0) return null;

  const map = new Map<string, Directive>();
  for (const d of directives) if (!d.duplicate) map.set(d.name, d);
  const get = (n: string) => map.get(n);
  const findings: Finding[] = [];
  const add = (f: Finding) => findings.push(f);

  const lower = (vals: string[]) => vals.map((v) => v.toLowerCase());
  const resolve = (chain: string[]): { via: string | null; values: string[] } => {
    for (const n of chain) {
      const d = get(n);
      if (d) return { via: n, values: d.values };
    }
    return { via: null, values: [] };
  };

  // --- 入力の形式 ---
  if (reportOnly) {
    add({
      severity: "info",
      title: "Report-Only のポリシーです",
      detail:
        "Content-Security-Policy-Report-Only は違反を報告するだけで、何もブロックしません。本番で守りたい場合は Content-Security-Policy として返してください。",
    });
  }

  // --- ディレクティブ名 ---
  for (const d of directives) {
    if (d.duplicate) {
      add({
        severity: "medium",
        directive: d.name,
        title: `${d.name} が2回以上書かれています`,
        detail: "同じ名前のディレクティブは最初の1つだけが使われ、2つ目以降は無視されます。後ろに足した値は効いていません。",
        fix: "1つのディレクティブにまとめてください。",
      });
    } else if (DEPRECATED[d.name]) {
      add({ severity: "low", directive: d.name, title: `${d.name} は廃止されています`, detail: DEPRECATED[d.name] });
    } else if (!d.known) {
      const guess = closestKnown(d.name);
      add({
        severity: "medium",
        directive: d.name,
        title: `${d.name} という名前のディレクティブはありません`,
        detail: "ブラウザは知らない名前のディレクティブを無視します。綴りの間違いだと、守っているつもりで何も制限されていません。",
        fix: guess ? `${guess} の書き間違いではありませんか。` : undefined,
      });
    }
  }

  // --- 引用符のないキーワード、'none' の混在、http: ---
  for (const d of directives) {
    if (d.duplicate) continue;
    const vals = lower(d.values);
    // 'strict-dynamic' と nonce/hash があるスクリプトの指定では、スキームやホストは無視される
    const strictHere =
      vals.includes("'strict-dynamic'") && vals.some((x) => x.startsWith("'nonce-") || /^'sha(256|384|512)-/.test(x));
    for (const v of vals) {
      const bare = v.replace(/^'|'$/g, "");
      if (!v.startsWith("'") && (KEYWORDS.includes(v) || /^(nonce|sha256|sha384|sha512)-/.test(v))) {
        add({
          severity: "high",
          directive: d.name,
          title: `${v} が引用符で囲まれていません`,
          detail: `キーワードは '${bare}' のようにシングルクォートで囲む必要があります。囲まないと「${v}」という名前のホストとして扱われ、意図した意味になりません。`,
          fix: `'${bare}' と書いてください。`,
        });
      }
      if ((/^http:\/\//.test(v) || v === "http:") && !strictHere) {
        add({
          severity: "medium",
          directive: d.name,
          title: `暗号化されない ${v} を許可しています`,
          detail: "http で読み込んだ内容は、通信の途中で書き換えられる可能性があります。",
          fix: "https の URL に変えてください。",
        });
      }
    }
    if (vals.includes("'none'") && vals.length > 1) {
      add({
        severity: "low",
        directive: d.name,
        title: "'none' が他の値と一緒に書かれています",
        detail: "'none' は他の値と一緒に書くと無視されます。何も許可しないつもりなら、'none' だけにしてください。",
      });
    }
  }

  // --- スクリプト ---
  const script = resolve(["script-src", "default-src"]);
  const sv = lower(script.values);
  const hasNonce = sv.some((v) => v.startsWith("'nonce-"));
  const hasHash = sv.some((v) => /^'sha(256|384|512)-/.test(v));
  const strictDynamic = sv.includes("'strict-dynamic'");
  const strict = strictDynamic && (hasNonce || hasHash);
  const scriptLabel = script.via ?? "script-src";

  if (!script.via) {
    add({
      key: "script-none",
        severity: "high",
      directive: "script-src",
      title: "スクリプトの読み込み元が制限されていません",
      detail: "script-src も default-src もないため、どこからでもスクリプトを読み込めます。XSS への備えとしては、CSP がないのと同じです。",
      fix: "script-src 'nonce-{ランダムな値}' 'strict-dynamic'; を加えてください（下の「推奨するポリシー」を参照）。",
    });
  } else {
    if (sv.includes("'unsafe-inline'")) {
      if (hasNonce || hasHash) {
        add({
          severity: "info",
          directive: scriptLabel,
          title: "'unsafe-inline' は nonce / hash があるので無視されます",
          detail: "nonce か hash を指定すると、CSP Level 2 以降に対応したブラウザは 'unsafe-inline' を無視します。古いブラウザ向けの後方互換として残すのは問題ありません。",
        });
      } else {
        add({
          key: "script-inline",
        severity: "high",
          directive: scriptLabel,
          title: "インラインスクリプトを無条件に許可しています（'unsafe-inline'）",
          detail: "<script> タグや onclick などのイベント属性に書かれたスクリプトがすべて実行されます。XSS で差し込まれたスクリプトも止まりません。",
          fix: "インラインスクリプトに nonce か hash を付け、'unsafe-inline' の代わりに 'nonce-…' や 'sha256-…' を指定してください。",
        });
      }
    }
    if (sv.includes("'unsafe-eval'")) {
      add({
        key: "script-eval",
        severity: "medium",
        directive: scriptLabel,
        title: "eval() を許可しています（'unsafe-eval'）",
        detail: "eval() や new Function() で文字列をコードとして実行できます。差し込まれた文字列がそのまま実行される経路が残ります。",
        fix: "eval を使うライブラリを置き換え、'unsafe-eval' を外してください。WebAssembly だけが必要なら 'wasm-unsafe-eval' を使えます。",
      });
    }
    if (strictDynamic && !hasNonce && !hasHash) {
      add({
        severity: "medium",
        directive: scriptLabel,
        title: "'strict-dynamic' に nonce も hash もありません",
        detail: "'strict-dynamic' は、nonce か hash で許可したスクリプトが読み込むスクリプトを信頼する仕組みです。起点がないと、対応ブラウザではスクリプトが1つも読み込まれません。",
        fix: "'nonce-…' か 'sha256-…' を一緒に指定してください。",
      });
    }
    // 何でも許可してしまう値
    const broad = sv.filter((v) => v === "*" || v === "https:" || v === "http:" || v === "data:" || v === "blob:");
    for (const v of broad) {
      if (strict) {
        add({
          severity: "info",
          directive: scriptLabel,
          title: `${v} は 'strict-dynamic' によって無視されます`,
          detail: "'strict-dynamic' に対応したブラウザでは、ホストやスキームの指定は無視されます。古いブラウザ向けのフォールバックとしてなら問題ありません。",
        });
      } else {
        add({
          key: "script-broad",
        severity: v === "blob:" ? "medium" : "high",
          directive: scriptLabel,
          title: `${v} でスクリプトの読み込みを広く許可しています`,
          detail:
            v === "data:"
              ? "data: URL のスクリプトを許可すると、攻撃者は外部のサーバーなしでスクリプトを差し込めます。"
              : v === "blob:"
                ? "blob: URL のスクリプトを許可すると、ページ内で作ったスクリプトを実行できる経路が増えます。"
                : "ほぼすべての配信元からスクリプトを読み込めるため、スクリプトの制限として働きません。",
          fix: "nonce か hash と 'strict-dynamic' を使う方式に切り替えてください。",
        });
      }
    }
    // 危険な配信元
    const hosts = sv.map(hostOf).filter((h): h is string => !!h && h !== "*");
    for (const h of hosts) {
      const hit = RISKY_HOSTS.find((r) => r.pattern.test(h));
      if (hit && !strict) {
        add({
          key: "script-host",
        severity: "high",
          directive: scriptLabel,
          title: `${h} を許可しています`,
          detail: `${hit.reason}。ここから読み込めるスクリプトを使って、CSP を迂回される余地があります。`,
          fix: "配信元を許可するのではなく、nonce か hash で個々のスクリプトを許可してください。",
        });
      }
    }
    if (hosts.length > 0 && !strict) {
      add({
        key: "script-allowlist",
        severity: "low",
        directive: scriptLabel,
        title: `配信元の許可リスト方式です（${hosts.length} 件のホスト）`,
        detail: "ホストを並べて許可する方式は、許可したホストに JSONP の口や古いライブラリがあると迂回されます。web.dev は、許可リスト方式の多くは迂回できるとして、nonce か hash を使う Strict CSP を勧めています。",
        fix: "script-src 'nonce-{ランダムな値}' 'strict-dynamic'; への移行を検討してください。",
      });
    }
    if (strict) {
      add({
        severity: "good",
        directive: scriptLabel,
        title: "nonce / hash と 'strict-dynamic' を使っています",
        detail: "許可リストに頼らない Strict CSP の形です。",
      });
    } else if ((hasNonce || hasHash) && !sv.includes("'unsafe-inline'")) {
      add({
        severity: "good",
        directive: scriptLabel,
        title: "nonce / hash でインラインスクリプトを許可しています",
        detail: "'unsafe-inline' を使わずにインラインスクリプトを動かせています。",
      });
    }
    for (const v of sv.filter((x) => x.startsWith("'nonce-"))) {
      const bits = nonceBits(v);
      if (bits < 128) {
        add({
          severity: "low",
          directive: scriptLabel,
          title: `nonce が短すぎます（約 ${bits} bit）`,
          detail: "CSP Level 3 は、nonce を 128 bit 以上のランダムな値にするよう求めています。また、nonce はレスポンスごとに毎回作り直す必要があります。",
          fix: "crypto.randomBytes(16) などで作った値を Base64 にして使ってください。",
        });
      }
    }
  }

  // --- object-src ---
  const object = resolve(["object-src", "default-src"]);
  const ov = lower(object.values);
  if (!(ov.length === 1 && ov[0] === "'none'")) {
    add({
      key: "object",
      severity: "medium",
      directive: "object-src",
      title: object.via ? `プラグイン（object / embed）を ${object.via} で許可しています` : "プラグイン（object / embed）が制限されていません",
      detail: "<object> や <embed> から読み込んだ内容は、スクリプトの制限をすり抜ける経路になりえます。使っていないなら止めるのが定石です。",
      fix: "object-src 'none'; を加えてください。",
    });
  } else {
    add({ severity: "good", directive: object.via ?? "object-src", title: "object-src が 'none' です", detail: "プラグイン経由の読み込みを止めています。" });
  }

  // --- base-uri（default-src を継承しない） ---
  const base = get("base-uri");
  if (!base) {
    add({
      key: "base-uri",
        severity: "medium",
      directive: "base-uri",
      title: "base-uri がありません",
      detail: "base-uri は default-src を継承しません。HTML を差し込まれて <base href> を書かれると、相対 URL で読み込んでいるスクリプトの読み込み先を攻撃者のサーバーに変えられます。",
      fix: "base-uri 'none';（<base> を使っていなければ）か base-uri 'self'; を加えてください。",
    });
  } else {
    add({ severity: "good", directive: "base-uri", title: `base-uri を指定しています（${base.values.join(" ") || "値なし"}）`, detail: "<base> タグの差し込みによる読み込み先の書き換えを防ぎます。" });
  }

  // --- frame-ancestors（default-src を継承しない、meta では無効） ---
  const fa = get("frame-ancestors");
  if (source === "meta") {
    for (const n of ["frame-ancestors", "report-uri", "sandbox"]) {
      if (get(n)) {
        add({
          severity: "medium",
          directive: n,
          title: `${n} は meta タグでは使えません`,
          detail: `${n} は HTTP のレスポンスヘッダーで返したときだけ有効です。meta タグに書いても無視されます。`,
          fix: "サーバーや CDN の設定で、Content-Security-Policy ヘッダーとして返してください。",
        });
      }
    }
  }
  const xfo = input.match(/^\s*x-frame-options\s*:\s*(deny|sameorigin)\s*$/im);
  if (!fa && xfo) {
    add({
      severity: "low",
      directive: "frame-ancestors",
      title: `frame-ancestors はありませんが、X-Frame-Options: ${xfo[1].toUpperCase()} があります`,
      detail: "貼り付けたヘッダーに X-Frame-Options があるので、クリックジャッキングは防げています。CSP の frame-ancestors が後継で、両方あるときは frame-ancestors が優先されます。",
      fix: `同じ意味の frame-ancestors ${xfo[1].toLowerCase() === "deny" ? "'none'" : "'self'"}; を CSP にも加えると確実です。`,
    });
  } else if (!fa) {
    add({
      key: "frame-ancestors",
        severity: "medium",
      directive: "frame-ancestors",
      title: "frame-ancestors がありません（クリックジャッキング対策）",
      detail: "frame-ancestors は default-src を継承しません。ほかのサイトに iframe で埋め込まれ、透明に重ねてクリックさせる攻撃を防げません（X-Frame-Options を別に返していれば、そちらで防げます）。",
      fix: "埋め込みが不要なら frame-ancestors 'none'; を加えてください。",
    });
  } else if (source !== "meta") {
    const fv = lower(fa.values);
    if (fv.includes("*") || fv.includes("https:")) {
      add({ severity: "medium", directive: "frame-ancestors", title: "frame-ancestors がどこからの埋め込みも許可しています", detail: "どのサイトからでも iframe で埋め込めるため、クリックジャッキングを防げません。", fix: "frame-ancestors 'none'; か、許可する親のオリジンを明示してください。" });
    } else {
      add({ severity: "good", directive: "frame-ancestors", title: `frame-ancestors を指定しています（${fa.values.join(" ") || "値なし"}）`, detail: "ほかのサイトへの埋め込みを制御しています。" });
    }
  }

  // --- form-action（default-src を継承しない） ---
  if (!get("form-action")) {
    add({
      key: "form-action",
        severity: "low",
      directive: "form-action",
      title: "form-action がありません",
      detail: "form-action は default-src を継承しません。差し込まれたフォームから、入力内容を外部のサーバーへ送らせる余地が残ります。",
      fix: "form-action 'self'; を加えてください。",
    });
  }

  // --- default-src ---
  if (!get("default-src")) {
    add({
      key: "default-src",
        severity: strict ? "info" : "low",
      directive: "default-src",
      title: "default-src がありません",
      detail: "default-src がないと、個別に指定していない種類（画像・通信・フォントなど）は制限されません。",
      fix: "default-src 'self'; を基本に、必要な種類だけ個別に広げてください。",
    });
  }

  // --- style ---
  const style = resolve(["style-src", "default-src"]);
  const stv = lower(style.values);
  if (style.via && stv.includes("'unsafe-inline'") && !stv.some((v) => v.startsWith("'nonce-") || /^'sha(256|384|512)-/.test(v))) {
    add({
      key: "style-inline",
        severity: "low",
      directive: style.via,
      title: "インラインのスタイルを許可しています",
      detail: "CSS を差し込まれると、画面の偽装や、属性セレクタを使った情報の読み取りに悪用されることがあります。スクリプトほど危険ではないため、多くのサイトは許容しています。",
    });
  }

  // --- その他 ---
  if (get("upgrade-insecure-requests")) {
    add({ severity: "good", directive: "upgrade-insecure-requests", title: "upgrade-insecure-requests を指定しています", detail: "ページ内の http の読み込みを https に置き換えます。" });
  }
  const rtt = get("require-trusted-types-for");
  if (rtt && lower(rtt.values).includes("'script'")) {
    add({ severity: "good", directive: "require-trusted-types-for", title: "Trusted Types を必須にしています", detail: "innerHTML などへの文字列の直接代入を止め、DOM 経由の XSS を防ぎます。" });
  }
  if (get("report-uri") && !get("report-to")) {
    add({
      severity: "info",
      directive: "report-uri",
      title: "report-uri は非推奨です",
      detail: "CSP Level 3 では report-uri は非推奨で、report-to が後継です。report-to に対応していないブラウザもあるので、当面は両方を書くのが無難です。",
    });
  }
  for (const d of directives) {
    if (!d.duplicate && FETCH_DIRECTIVES.includes(d.name) && d.values.length === 0) {
      add({ severity: "info", directive: d.name, title: `${d.name} に値がありません`, detail: "値のないディレクティブは 'none' と同じで、何も読み込めません。意図どおりか確認してください。" });
    }
  }

  // --- 種類ごとに効いている設定 ---
  const row = (label: string, chain: string[], noFallback = false): EffectiveRow => {
    const r = resolve(chain);
    return { label, via: r.via, values: r.values, fallback: !!r.via && r.via !== chain[0], noFallback };
  };
  const effective: EffectiveRow[] = [
    row("スクリプト", ["script-src-elem", "script-src", "default-src"]),
    row("スタイル", ["style-src-elem", "style-src", "default-src"]),
    row("画像", ["img-src", "default-src"]),
    row("フォント", ["font-src", "default-src"]),
    row("通信（fetch / XHR / WebSocket）", ["connect-src", "default-src"]),
    row("音声・動画", ["media-src", "default-src"]),
    row("iframe の中身", ["frame-src", "child-src", "default-src"]),
    row("Web Worker", ["worker-src", "child-src", "script-src", "default-src"]),
    row("プラグイン（object / embed）", ["object-src", "default-src"]),
    row("<base> の URL", ["base-uri"], true),
    row("フォームの送信先", ["form-action"], true),
    row("このページを埋め込める親", ["frame-ancestors"], true),
  ];

  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2, info: 3, good: 4 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return { directives, findings, effective };
}
