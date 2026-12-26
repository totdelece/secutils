// SPF (RFC 7208) と DMARC (RFC 9989) のレコードを判定する。
// DNS の問い合わせは呼び出し側から渡す関数（fetchTxt）に任せ、このファイルは通信しない。

export type Severity = "high" | "medium" | "low" | "info" | "good";

export type Finding = {
  severity: Severity;
  title: string;
  detail: string;
  fix?: string;
};

const ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2, info: 3, good: 4 };
const sortFindings = (f: Finding[]) => [...f].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);

// ---------------------------------------------------------------- SPF

export type SpfTerm = {
  raw: string;
  kind: "mechanism" | "modifier" | "unknown";
  qualifier: "+" | "-" | "~" | "?";
  name: string;
  value: string;
  lookup: boolean;
};

const MECHANISMS = ["all", "include", "a", "mx", "ptr", "ip4", "ip6", "exists"];
const LOOKUP_TERMS = ["include", "a", "mx", "ptr", "exists", "redirect"];

export function isSpf(record: string) {
  return /^v=spf1(\s|$)/i.test(record.trim());
}

export function isDmarc(record: string) {
  return /^v\s*=\s*DMARC1\s*(;|$)/.test(record.trim());
}

function validIp4(v: string) {
  const [ip, cidr, extra] = v.split("/");
  if (extra !== undefined) return false;
  const parts = ip.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return false;
  if (cidr !== undefined && (!/^\d{1,2}$/.test(cidr) || Number(cidr) > 32)) return false;
  return true;
}

function validIp6(v: string) {
  const [ip, cidr, extra] = v.split("/");
  if (extra !== undefined || !ip.includes(":") || !/^[0-9a-f:.]+$/i.test(ip)) return false;
  if ((ip.match(/::/g) ?? []).length > 1) return false;
  if (cidr !== undefined && (!/^\d{1,3}$/.test(cidr) || Number(cidr) > 128)) return false;
  return true;
}

export function parseSpf(record: string): SpfTerm[] {
  const parts = record.trim().split(/\s+/).slice(1);
  return parts.map((raw) => {
    // 修飾子（name=value）。"=" が ":" や "/" より前にあるもの
    const eq = raw.indexOf("=");
    const colon = raw.search(/[:/]/);
    if (eq > 0 && (colon === -1 || eq < colon)) {
      const name = raw.slice(0, eq).toLowerCase();
      return { raw, kind: "modifier", qualifier: "+", name, value: raw.slice(eq + 1), lookup: name === "redirect" };
    }
    let rest = raw;
    let qualifier: SpfTerm["qualifier"] = "+";
    if ("+-~?".includes(rest[0])) {
      qualifier = rest[0] as SpfTerm["qualifier"];
      rest = rest.slice(1);
    }
    const m = rest.match(/^([a-z0-9]+)(?:([:/])(.*))?$/i);
    const name = (m?.[1] ?? rest).toLowerCase();
    const value = m?.[2] === "/" ? `/${m[3]}` : (m?.[3] ?? "");
    const known = MECHANISMS.includes(name);
    return { raw, kind: known ? "mechanism" : "unknown", qualifier, name, value, lookup: known && LOOKUP_TERMS.includes(name) };
  });
}

export type SpfNode = {
  domain: string;
  record: string | null;
  error?: string;
  terms: SpfTerm[];
  children: SpfNode[];
};

export type SpfTree = {
  root: SpfNode;
  lookups: number;
  voidLookups: number;
  loops: string[];
  missing: string[];
};

export type FetchTxt = (name: string) => Promise<{ status: "ok" | "nxdomain" | "error"; records: string[] }>;

/** include と redirect をたどり、DNS を引く項目の数を数える（RFC 7208 4.6.4） */
export async function resolveSpfTree(domain: string, fetchTxt: FetchTxt, rootRecord?: string): Promise<SpfTree> {
  let lookups = 0;
  let voidLookups = 0;
  const loops: string[] = [];
  const missing: string[] = [];
  let budget = 40; // 問い合わせすぎないための上限

  async function visit(name: string, path: string[], given?: string): Promise<SpfNode> {
    let record: string | null = given ?? null;
    if (given === undefined) {
      if (budget-- <= 0) return { domain: name, record: null, error: "問い合わせ数の上限に達したため、ここから先は調べていません", terms: [], children: [] };
      const res = await fetchTxt(name);
      if (res.status === "error") return { domain: name, record: null, error: "DNS の問い合わせに失敗しました", terms: [], children: [] };
      const spf = res.records.filter(isSpf);
      if (spf.length === 0) {
        voidLookups++;
        missing.push(name);
        return { domain: name, record: null, error: res.status === "nxdomain" ? "ドメインが存在しません" : "SPF レコードがありません", terms: [], children: [] };
      }
      if (spf.length > 1) {
        return { domain: name, record: spf.join(" | "), error: "SPF レコードが複数あります（permerror）", terms: [], children: [] };
      }
      record = spf[0];
    }
    const terms = parseSpf(record ?? "");
    const node: SpfNode = { domain: name, record, terms, children: [] };
    const hasAll = terms.some((t) => t.kind === "mechanism" && t.name === "all");
    for (const t of terms) {
      if (!t.lookup) continue;
      if (t.name === "redirect" && hasAll) continue; // all があると redirect は無視される
      lookups++;
      if (t.name !== "include" && t.name !== "redirect") continue;
      const target = t.value.toLowerCase().replace(/\.$/, "");
      if (!target || target.includes("%")) continue; // マクロは展開しない
      if (path.includes(target)) {
        loops.push(target);
        continue;
      }
      node.children.push(await visit(target, [...path, target]));
    }
    return node;
  }

  const root = await visit(domain.toLowerCase(), [domain.toLowerCase()], rootRecord);
  return { root, lookups, voidLookups, loops, missing };
}

export function evaluateSpf(record: string, opts: { tree?: SpfTree; recordCount?: number } = {}): Finding[] {
  const out: Finding[] = [];
  const add = (f: Finding) => out.push(f);
  const r = record.trim();

  if (opts.recordCount !== undefined && opts.recordCount > 1) {
    add({
      severity: "high",
      title: `SPF レコードが ${opts.recordCount} 個あります`,
      detail: "RFC 7208 は、1つのドメインに SPF レコードを複数置くことを禁じています。受信側は permerror（設定エラー）として扱い、SPF が効きません。",
      fix: "1つのレコードにまとめてください（include や ip4 を1行に並べます）。",
    });
  }
  if (!isSpf(r)) {
    add({ severity: "high", title: "v=spf1 で始まっていません", detail: "SPF レコードは v=spf1 で始まる必要があります。それ以外は SPF として扱われません。" });
    return out;
  }

  const terms = parseSpf(r);
  const mechs = terms.filter((t) => t.kind === "mechanism");
  const allIdx = terms.findIndex((t) => t.kind === "mechanism" && t.name === "all");
  const all = allIdx >= 0 ? terms[allIdx] : undefined;
  const redirect = terms.filter((t) => t.kind === "modifier" && t.name === "redirect");
  const exp = terms.filter((t) => t.kind === "modifier" && t.name === "exp");

  for (const t of terms.filter((t) => t.kind === "unknown")) {
    add({
      severity: "high",
      title: `「${t.raw}」は SPF の仕組みとして認識されません`,
      detail: "SPF は、レコードのどこかに文法の誤りがあると全体が permerror（設定エラー）になります。綴りの間違いや、ip4: のコロン抜けがよくある原因です。",
      fix: `使える仕組みは ${MECHANISMS.join(" / ")} と、修飾子の redirect= / exp= です。`,
    });
  }
  for (const t of mechs) {
    if (t.name === "ip4" && !validIp4(t.value))
      add({ severity: "high", title: `ip4 の値が正しくありません（${t.raw}）`, detail: "IPv4 アドレス（必要なら /0〜/32）の形になっていないため、レコード全体が permerror になります。" });
    if (t.name === "ip6" && !validIp6(t.value))
      add({ severity: "high", title: `ip6 の値が正しくありません（${t.raw}）`, detail: "IPv6 アドレス（必要なら /0〜/128）の形になっていないため、レコード全体が permerror になります。" });
    if (["include", "exists"].includes(t.name) && !t.value)
      add({ severity: "high", title: `${t.name} にドメインがありません`, detail: `${t.name}: の後にドメイン名が必要です。文法の誤りとしてレコード全体が permerror になります。` });
  }
  if (redirect.length > 1 || exp.length > 1) {
    add({ severity: "high", title: "redirect か exp が2回以上あります", detail: "RFC 7208 では、redirect と exp はそれぞれ1回までです。2回以上あると permerror になります。" });
  }

  if (!all && redirect.length === 0) {
    add({
      severity: "medium",
      title: "all がありません",
      detail: "どの仕組みにも当てはまらなかった送信元は Neutral（判断しない）になります。並べた送信元以外からのなりすましを「拒否」とは伝えられません。",
      fix: "末尾に -all（または ~all）を付けてください。",
    });
  } else if (all) {
    if (all.qualifier === "+")
      add({
        severity: "high",
        title: all.raw === "all" ? "all に修飾子がなく、+all と同じ意味です" : "+all が指定されています",
        detail: "インターネット上のすべてのサーバーに、このドメインからの送信を許可しています。SPF がないのと同じか、それより悪い状態です。",
        fix: "-all か ~all に変えてください。",
      });
    else if (all.qualifier === "?")
      add({ severity: "medium", title: "?all（Neutral）です", detail: "並べた送信元以外を「判断しない」と伝えています。なりすましへの防御にはなりません。", fix: "-all か ~all に変えてください。" });
    else if (all.qualifier === "~")
      add({ severity: "info", title: "~all（SoftFail）です", detail: "並べた送信元以外を「疑わしい」と伝えます。実際に受け取るか拒否するかは、DMARC のポリシーと受信側の判断で決まります。DMARC を reject か quarantine にしているなら、~all でも多くの場合は十分です。" });
    else add({ severity: "good", title: "-all（Fail）で終わっています", detail: "並べた送信元以外からの送信は「拒否」と受信側に伝えます。" });

    const after = terms.slice(allIdx + 1).filter((t) => t.kind === "mechanism");
    if (after.length)
      add({ severity: "low", title: "all より後ろに仕組みがあります", detail: `all より後ろの ${after.map((t) => t.raw).join(" ")} は評価されません。`, fix: "all は最後に置いてください。" });
    if (redirect.length)
      add({ severity: "low", title: "all と redirect が両方あります", detail: "all がある場合、redirect は位置に関係なく無視されます（RFC 7208 5.1）。" });
  }

  for (const t of mechs.filter((t) => t.name === "ptr"))
    add({ severity: "low", title: `ptr を使っています（${t.raw}）`, detail: "RFC 7208 は ptr を「公開すべきでない（SHOULD NOT）」としています。遅く、DNS に負荷をかけ、受信側によっては無視されます。", fix: "送信元の IP アドレスを ip4 / ip6 で指定してください。" });

  // DNS を引く項目の数
  const top = terms.filter((t) => t.lookup && !(t.name === "redirect" && all)).length;
  const tree = opts.tree;
  const count = tree ? tree.lookups : top;
  if (count > 10)
    add({
      severity: "high",
      title: `DNS を引く項目が ${count} 個あり、上限の10を超えています`,
      detail: "include・a・mx・ptr・exists・redirect は、たどった先の分も含めて合計10個までです（RFC 7208 4.6.4）。SPF は前から順に評価され、11個目を引く必要が出た時点で permerror になります。前のほうの項目に当てはまる送信元は合格しますが、後ろの項目で認証されるはずの正規のメールは失敗します。",
      fix: "使っていない include を外す、送信サービスの IP アドレスが固定なら ip4 / ip6 に置き換える、などで数を減らしてください。",
    });
  else if (count >= 8)
    add({ severity: "low", title: `DNS を引く項目が ${count} 個あります（上限は10）`, detail: "上限に近づいています。include 先の送信サービスが自分のレコードを増やすと、こちらが何も変えなくても上限を超えることがあります。" });
  else if (tree && count > 0)
    add({ severity: "info", title: `DNS を引く項目は、include 先も含めて ${count} 個です（上限は10）`, detail: "上限の10以内です。" });
  else if (top > 0)
    add({ severity: "info", title: `このレコードで DNS を引く項目は ${top} 個です`, detail: "include 先のレコードの分は含んでいません。ドメイン名を入れて「DNS で調べる」を使うと、include 先までたどって数えます。" });

  if (tree) {
    if (tree.voidLookups > 2)
      add({ severity: "medium", title: `存在しない・SPF のない参照先が ${tree.voidLookups} 個あります`, detail: `RFC 7208 は、空振りする問い合わせ（void lookup）を2回までに制限するよう求めています（${tree.missing.join(", ")}）。超えると permerror にする受信側があります。` });
    else if (tree.missing.length)
      add({ severity: "medium", title: `include 先に SPF がありません（${tree.missing.join(", ")}）`, detail: "include した先に SPF レコードがないと、その include は permerror を返します（RFC 7208 5.2）。" });
    if (tree.loops.length)
      add({ severity: "high", title: "include が循環しています", detail: `${tree.loops.join(", ")} が自分自身を参照しています。受信側は上限に達して permerror になります。` });
  }

  if (r.length > 255)
    add({ severity: "info", title: `レコードが ${r.length} 文字あります`, detail: "TXT レコードの1つの文字列は255文字までです。DNS の管理画面によっては、自動で分割されるか、\"...\" \"...\" のように自分で区切る必要があります。" });

  if (r.replace(/\s+/g, " ").toLowerCase() === "v=spf1 -all")
    add({ severity: "good", title: "メールを送らないドメインの書き方です", detail: "v=spf1 -all は「このドメインから送るサーバーはない」という宣言です。メールを使わないドメインでは、DMARC の p=reject と組み合わせるのが定番です。" });

  return sortFindings(out);
}

// ---------------------------------------------------------------- DMARC

export type DmarcTag = { name: string; value: string; known: boolean; duplicate: boolean };

const DMARC_TAGS = ["v", "p", "sp", "np", "adkim", "aspf", "fo", "rua", "ruf", "psd", "t"];
const LEGACY_TAGS: Record<string, string> = {
  pct: "RFC 9989 で削除されました。旧仕様（RFC 7489）に従う受信側は今も解釈することがあります。",
  rf: "RFC 9989 で削除されました。",
  ri: "RFC 9989 で削除されました（集計レポートの間隔は受信側が決めます）。",
};
const POLICY_RANK: Record<string, number> = { none: 0, quarantine: 1, reject: 2 };

export function parseDmarc(record: string): DmarcTag[] {
  const seen = new Set<string>();
  return record
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const i = s.indexOf("=");
      const name = (i >= 0 ? s.slice(0, i) : s).trim().toLowerCase();
      const value = i >= 0 ? s.slice(i + 1).trim() : "";
      const duplicate = seen.has(name);
      seen.add(name);
      return { name, value, known: DMARC_TAGS.includes(name), duplicate };
    });
}

function closest(name: string) {
  return [...DMARC_TAGS, ...Object.keys(LEGACY_TAGS)].find((t) => t.length > 1 && levenshtein(name, t) === 1);
}

function levenshtein(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function evaluateDmarc(record: string, opts: { foundAt?: string; queried?: string; recordCount?: number } = {}): Finding[] {
  const out: Finding[] = [];
  const add = (f: Finding) => out.push(f);
  const tags = parseDmarc(record);
  const get = (n: string) => tags.find((t) => t.name === n && !t.duplicate)?.value;

  if (opts.recordCount !== undefined && opts.recordCount > 1)
    add({ severity: "high", title: `DMARC レコードが ${opts.recordCount} 個あります`, detail: "DMARC レコードが複数あると、受信側はポリシーがないものとして扱います。", fix: "1つにまとめてください。" });

  if (!tags.length || tags[0].name !== "v" || tags[0].value !== "DMARC1") {
    add({
      severity: "high",
      title: "v=DMARC1 が先頭にありません",
      detail: "DMARC レコードは v=DMARC1 で始まる必要があり（大文字・小文字も区別）、そうでなければレコード全体が無視されます（RFC 9989 4.7）。",
      fix: "v=DMARC1; p=reject; のように v=DMARC1 を先頭に書いてください。",
    });
    return out;
  }

  const dups = [...new Set(tags.filter((t) => t.duplicate).map((t) => t.name))];
  if (dups.length)
    add({ severity: "high", title: `同じタグが2回あります（${dups.join(", ")}）`, detail: "DMARC が使うタグと値の書式（DKIM と同じ）では、同じタグが2回あるとレコード全体が無効になります。" });

  if (opts.foundAt && opts.queried && opts.foundAt !== opts.queried)
    add({ severity: "info", title: `${opts.queried} には DMARC がなく、${opts.foundAt} のレコードが使われます`, detail: "DMARC は、サブドメインにレコードがなければ上位のドメインのレコードを探します（RFC 9989 4.10 の DNS Tree Walk）。サブドメインには sp（存在しないサブドメインには np）が適用されます。" });

  const p = get("p");
  const policyCheck = (tag: string, v: string | undefined) => {
    if (v !== undefined && !(v in POLICY_RANK))
      add({ severity: "high", title: `${tag}=${v} は正しい値ではありません`, detail: `${tag} に使える値は none / quarantine / reject の3つだけです。` });
  };
  policyCheck("p", p);
  policyCheck("sp", get("sp"));
  policyCheck("np", get("np"));

  const testMode = get("t") === "y";
  if (p === undefined)
    add({ severity: "medium", title: "p がありません", detail: "p がない DMARC レコードは p=none として扱われます（RFC 9989）。認証に失敗したメールへの指示が何もない状態です。", fix: "p=quarantine か p=reject を書いてください。" });
  else if (p === "none")
    add({
      severity: "medium",
      title: "p=none（監視のみ）です",
      detail: "認証に失敗したメールについて、受信側に何も求めていません。レポートで状況を確かめる段階としては正しい設定ですが、このままではなりすましメールは止まりません。",
      fix: "レポート（rua）で正規の送信元がすべて認証に通っていることを確かめたら、quarantine → reject と強めてください。",
    });
  else if (p === "quarantine")
    add({ severity: testMode ? "low" : "good", title: "p=quarantine（迷惑メール扱い）です", detail: "認証に失敗したメールは、迷惑メールフォルダーに入れるなど疑わしいものとして扱うよう求めています。" });
  else if (p === "reject")
    add({ severity: testMode ? "low" : "good", title: "p=reject（受け取り拒否）です", detail: "認証に失敗したメールは受け取らないよう求めています。なりすましに対していちばん強い設定です。" });

  if (testMode && p && p !== "none")
    add({ severity: "low", title: "t=y（テストモード）です", detail: `RFC 9989 の t=y は、ポリシーを1段階弱めて適用するよう求めます。p=${p} でも実際には ${p === "reject" ? "quarantine" : "none"} として扱われます。`, fix: "テストが終わったら t=y を外してください。" });

  const sp = get("sp");
  if (p && sp && p in POLICY_RANK && sp in POLICY_RANK && POLICY_RANK[sp] < POLICY_RANK[p])
    add({ severity: "medium", title: `サブドメインのポリシー（sp=${sp}）が p より弱くなっています`, detail: "攻撃者は、存在するサブドメインを名乗って p の制限を避けられます。", fix: "サブドメインからメールを送っていないなら sp を外すか、p と同じにしてください。" });
  const np = get("np");
  if (np && np in POLICY_RANK && POLICY_RANK[np] < POLICY_RANK[sp ?? p ?? "none"])
    add({ severity: "low", title: `存在しないサブドメインのポリシー（np=${np}）が弱くなっています`, detail: "np は、DNS に存在しないサブドメインを名乗ったメールへの指示です。存在しないサブドメインから正規のメールが送られることはないので、通常は reject で困りません。" });

  const rua = get("rua");
  if (!rua)
    add({ severity: p === "reject" ? "info" : "low", title: "集計レポートの送り先（rua）がありません", detail: "rua がないと、受信側は集計レポートを送りません。誰がこのドメインを名乗って送っているかが分からないため、ポリシーを強めてよいかの判断材料がなくなります。メールを送らないドメインで p=reject にしているなら、なくても困りません。" });
  else {
    const bad = rua.split(",").map((s) => s.trim()).filter((s) => !/^mailto:[^@\s]+@[^@\s]+$/i.test(s) && !/^https:\/\//i.test(s));
    if (bad.length)
      add({ severity: "low", title: `rua の書き方が正しくない可能性があります（${bad.join(", ")}）`, detail: "rua には mailto:report@example.com のように URI で書きます。mailto: が抜けていると、受信側はレポートを送れません。" });
    else add({ severity: "good", title: "集計レポートの送り先（rua）があります", detail: "受信側から、このドメインを名乗ったメールの認証結果が届きます。" });
  }

  for (const [tag, label] of [
    ["adkim", "DKIM"],
    ["aspf", "SPF"],
  ] as const) {
    const v = get(tag);
    if (v !== undefined && v !== "r" && v !== "s")
      add({ severity: "high", title: `${tag}=${v} は正しい値ではありません`, detail: `${tag} に使える値は r（緩い一致）か s（厳密な一致）だけです。` });
    else if (v === "s")
      add({ severity: "info", title: `${tag}=s（${label} の厳密な一致）です`, detail: `From のドメインと ${label} のドメインが完全に同じでないと合格しません。サブドメインから送るメールがあると失敗します。` });
  }

  for (const t of tags.filter((t) => !t.known && !t.duplicate)) {
    if (t.name in LEGACY_TAGS) {
      const partial = t.name === "pct" && Number(t.value) < 100;
      add({
        severity: partial ? "low" : "info",
        title: `${t.name}=${t.value} は現在の仕様にないタグです`,
        detail: LEGACY_TAGS[t.name] + (partial ? `旧仕様の受信側では、認証に失敗したメールのうち ${t.value}% にしかポリシーが適用されません。` : ""),
        fix: t.name === "pct" ? "段階的に強めたい場合は、RFC 9989 の t=y（テストモード）を使います。" : undefined,
      });
    } else {
      const near = closest(t.name);
      add({ severity: "low", title: `「${t.name}」というタグはありません`, detail: "知らないタグは無視されます。" + (near ? `「${near}」の書き間違いではありませんか。` : "") });
    }
  }

  return sortFindings(out);
}

export function nonSendingCheck(spf: string | null, dmarc: string | null): Finding | null {
  const spfNone = !!spf && spf.trim().replace(/\s+/g, " ").toLowerCase() === "v=spf1 -all";
  const p = dmarc ? parseDmarc(dmarc).find((t) => t.name === "p")?.value : undefined;
  if (spfNone && p === "reject")
    return { severity: "good", title: "メールを送らないドメインとして推奨どおりの設定です", detail: "SPF の v=spf1 -all と DMARC の p=reject で、このドメインを名乗ったメールは受信側で拒否されます。" };
  if (spfNone && p !== "reject")
    return { severity: "medium", title: "SPF では「送らない」と宣言していますが、DMARC が reject ではありません", detail: "SPF だけでは、メールの From に表示されるドメインのなりすましは止まりません。From のドメインを守るのは DMARC です。", fix: "_dmarc に v=DMARC1; p=reject; を追加してください。" };
  return null;
}

// ---------------------------------------------------------------- 入力の読み取り

/** dig や nslookup の出力も含め、入力から SPF と DMARC のレコードを取り出す */
export function extractRecords(input: string): { spf: string[]; dmarc: string[] } {
  const spf: string[] = [];
  const dmarc: string[] = [];
  for (const line of input.split(/\r?\n/)) {
    let s = line.trim();
    if (!s) continue;
    // "v=spf1 ..." "..." のように分割された文字列をつなぐ
    if (s.includes('"')) {
      const strs = [...s.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
      if (strs.length) s = strs.join("");
    }
    s = s.replace(/^.*?(v=spf1)/i, "$1").replace(/^.*?(v\s*=\s*DMARC1)/, "$1");
    if (isSpf(s)) spf.push(s);
    else if (isDmarc(s)) dmarc.push(s);
  }
  return { spf, dmarc };
}

export function looksLikeDomain(input: string) {
  const s = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\.$/, "");
  return /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/.test(s) ? s : null;
}

/** DMARC の DNS Tree Walk（RFC 9989 4.10）を簡略化したもの。上位のラベルへ最大8段 */
export async function findDmarc(domain: string, fetchTxt: FetchTxt): Promise<{ at: string; records: string[] } | null> {
  const labels = domain.split(".");
  for (let i = 0; i < Math.min(labels.length - 1, 8); i++) {
    const name = labels.slice(i).join(".");
    const res = await fetchTxt(`_dmarc.${name}`);
    const recs = res.records.filter(isDmarc);
    if (recs.length) return { at: name, records: recs };
  }
  return null;
}
