import type { Metadata } from "next";
import Link from "next/link";
import { exploitStatusLabels, incidents, type Incident } from "@/lib/incidents";

export const metadata: Metadata = {
  title: "インシデント確認リファレンス - 自分が該当するかを最短で判定する",
  description:
    "解説記事で扱ったインシデントについて「自分が影響を受けたか」を確認する手順を一覧にしました。php2shell、npm大規模ワーム（keyv）、OVHcloud CLI、LiteLLM 1.107.0、Q-Dir/DesktopOK、ClickFix の影響条件・確認コマンド・IoCの有無・見落としやすい注意点を、コピーして実行できる形でまとめています。",
  alternates: { canonical: "/learn/incidents" },
};

const statusStyle: Record<string, string> = {
  exploited:
    "border-red-500/40 bg-red-500/10 text-red-900 dark:text-red-200",
  "none-reported":
    "border-amber-400/40 bg-amber-400/10 text-amber-900 dark:text-amber-200",
  ongoing:
    "border-orange-500/40 bg-orange-500/10 text-orange-900 dark:text-orange-200",
};

export default function IncidentsPage() {
  return (
    <div className="article-stage relative isolate overflow-hidden">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-[13px] text-fg-subtle">
          <Link href="/" className="transition hover:text-fg-primary">
            Tools
          </Link>
          <span>/</span>
          <Link href="/learn" className="transition hover:text-fg-primary">
            Learn
          </Link>
          <span>/</span>
          <span>インシデント確認</span>
        </nav>

        <header>
          <h1 className="text-[26px] font-bold leading-[1.25] text-fg-primary sm:text-[32px]">
            インシデント確認リファレンス
          </h1>
          <p className="mt-4 text-[15px] leading-8 text-fg-muted">
            「このニュース、うちは関係あるのか？」を<strong className="text-fg-primary">最短で判定する</strong>ための索引です。
            解説記事で扱った事案について、<strong className="text-fg-primary">影響条件・確認コマンド・見落としやすい注意点</strong>だけを並べました。
            背景や仕組みは各記事へのリンクから読めます。
          </p>
          <p className="mt-3 text-[13px] leading-7 text-fg-subtle">
            コマンドはコピーしてそのまま実行できます。判定に迷う場合は、各行の「注意」を先に読んでください。
            バージョン番号だけでは判断できない事案が複数あります。
          </p>
        </header>

        {/* 一覧（スキャン用） */}
        <section className="mt-12">
          <h2 className="text-[19px] font-bold text-fg-primary">一覧</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-border-strong text-left text-fg-muted">
                  <th className="py-2.5 pr-4 font-semibold">事案</th>
                  <th className="py-2.5 pr-4 font-semibold whitespace-nowrap">時期</th>
                  <th className="py-2.5 font-semibold whitespace-nowrap">悪用</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident, index) => (
                  <tr
                    key={`${incident.slug}-${index}`}
                    className="border-b border-border-subtle align-top"
                  >
                    <td className="py-3 pr-4">
                      <a
                        href={`#i${index}`}
                        className="font-semibold text-fg-primary underline-offset-2 hover:text-accent hover:underline"
                      >
                        {incident.name}
                      </a>
                      {incident.aka && (
                        <span className="mt-0.5 block text-[12px] text-fg-subtle">
                          {incident.aka}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-fg-muted">
                      {incident.period}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11.5px] font-semibold ${statusStyle[incident.exploited]}`}
                      >
                        {exploitStatusLabels[incident.exploited]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 詳細 */}
        <section className="mt-14 space-y-10">
          {incidents.map((incident, index) => (
            <IncidentCard key={`${incident.slug}-detail-${index}`} incident={incident} index={index} />
          ))}
        </section>

        <footer className="mt-16 border-t border-border-subtle pt-8">
          <h2 className="text-[17px] font-bold text-fg-primary">
            判定でよく間違えるところ
          </h2>
          <ul className="mt-4 space-y-3 text-[13.5px] leading-7 text-fg-muted">
            <li>
              <strong className="text-fg-primary">バージョン番号だけで判断しない。</strong>
              Debian・RHEL 系などのディストリビューションは、バージョン番号を上げずに修正だけを取り込みます。
              逆に npm では、同じパッケージ名でも<strong className="text-fg-primary">公開日</strong>で汚染版かどうかが決まります。
            </li>
            <li>
              <strong className="text-fg-primary">配布元のチェックサムは、配布元が破られると一緒に書き換わる。</strong>
              期待値は自分のリポジトリ側に置いてください。
            </li>
            <li>
              <strong className="text-fg-primary">痕跡が無いことは、安全の証明ではない。</strong>
              起動に失敗した場合に記録が残らない仕組み（ClickFix の RunMRU）や、
              そもそも別の場所に残る亜種があります。
            </li>
            <li>
              <strong className="text-fg-primary">アンインストールや入れ替えで終わらない事案がある。</strong>
              別ディレクトリに常駐するもの（Q-Dir）、認証情報が既に持ち出されているもの（LiteLLM・OVHcloud）は、
              ローテーションまでやって完了です。
            </li>
          </ul>

          <div className="mt-8 rounded-xl border border-border-subtle bg-bg-sunken/40 p-5">
            <p className="text-[13.5px] leading-7 text-fg-muted">
              該当が見つかった場合の進め方は{" "}
              <Link
                href="/learn/security/incident-response-guide"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                セキュリティインシデント対応手順
              </Link>{" "}
              に、個人データが関わる場合の報告義務は{" "}
              <Link
                href="/learn/security/personal-data-breach-report"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                個人情報が漏えいしたときの報告義務
              </Link>{" "}
              にまとめています。<strong className="text-fg-primary">不正アクセスによる漏えいのおそれは、件数に関係なく報告対象</strong>になり得ます。
            </p>
            <p className="mt-3 text-[13.5px] leading-7 text-fg-muted">
              どの脆弱性から対応するかの優先順位は{" "}
              <Link
                href="/learn/security/vulnerability-prioritization"
                className="font-semibold text-accent underline-offset-2 hover:underline"
              >
                脆弱性の優先順位の付け方
              </Link>{" "}
              を参照してください。
            </p>
          </div>

          <p className="mt-8 text-[12px] leading-6 text-fg-subtle">
            IoC は防御・調査目的での利用を想定しています。本サイトの記事に攻撃の実証コード（PoC）は掲載していません。
            影響範囲や IoC は調査の進展にともなって更新されるため、対応時は各ベンダー・公的機関の最新情報をあわせてご確認ください。
          </p>
        </footer>
      </div>
    </div>
  );
}

function IncidentCard({ incident, index }: { incident: Incident; index: number }) {
  return (
    <article
      id={`i${index}`}
      className="scroll-mt-24 rounded-xl border border-border-subtle bg-bg-sunken/30 p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[18px] font-bold leading-snug text-fg-primary">
            {incident.name}
          </h2>
          {incident.aka && (
            <p className="mt-1 text-[12.5px] text-fg-subtle">{incident.aka}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-md border px-2 py-0.5 text-[11.5px] font-semibold ${statusStyle[incident.exploited]}`}
        >
          {exploitStatusLabels[incident.exploited]}
        </span>
      </div>

      <dl className="mt-5 space-y-3 text-[13.5px] leading-7">
        <Row label="時期">{incident.period}</Row>
        <Row label="関係するもの">{incident.surface}</Row>
        <Row label="影響条件">
          <ul className="space-y-1">
            {incident.affected.map((item) => (
              <li key={item}>・{item}</li>
            ))}
          </ul>
        </Row>
        {incident.window && <Row label="露出していた時間">{incident.window}</Row>}
        {incident.fixed && <Row label="対応版">{incident.fixed}</Row>}
        <Row label="まず見るところ">
          <strong className="text-fg-primary">{incident.firstCheck}</strong>
        </Row>
      </dl>

      {incident.command && (
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
            {incident.command.shell === "powershell"
              ? "PowerShell（管理者）"
              : "シェル"}
          </div>
          <pre className="overflow-x-auto rounded-lg border border-border-subtle bg-bg-base p-4 text-[12.5px] leading-6">
            <code>{incident.command.code}</code>
          </pre>
        </div>
      )}

      {incident.caveat && (
        <div className="mt-5 rounded-lg border border-amber-400/30 bg-amber-300/10 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            注意
          </div>
          <p className="mt-1.5 text-[13px] leading-7 text-amber-950 dark:text-amber-100">
            {incident.caveat}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-4 text-[12.5px]">
        <Link
          href={`/learn/security/${incident.slug}`}
          className="font-semibold text-accent underline-offset-2 hover:underline"
        >
          詳しい解説を読む →
        </Link>
        {incident.ioc && (
          <span className="text-fg-subtle">
            <strong className="text-fg-muted">IoC 掲載あり</strong>
            {incident.iocSummary && `：${incident.iocSummary}`}
          </span>
        )}
      </div>
    </article>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-fg-subtle">{label}</dt>
      <dd className="text-fg-muted">{children}</dd>
    </div>
  );
}
