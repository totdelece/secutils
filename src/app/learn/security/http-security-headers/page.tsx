import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "http-security-headers")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>はじめに: 7つのヘッダで防御層を作る</h2>
      <p>
        Web アプリの脆弱性対策はコード側だけではありません。<strong>HTTP レスポンスヘッダ</strong>でブラウザに「この挙動は禁止」「この通信ルールに従って」と指示することで、コード側の漏れを補う多層防御が成立します。
      </p>
      <p>
        本サイト <code>secutils</code> 自身も <a href="https://securityheaders.com" target="_blank" rel="noopener noreferrer">securityheaders.com</a> で <strong>A評価</strong>を取得しており、本記事ではその実装例を交えながら主要ヘッダ7つを解説します。<strong>無料で、コード変更ほぼゼロで、すぐに導入できる</strong>のがセキュリティヘッダの最大の魅力です。
      </p>
      <p>
        後半では、secutils.jp の本番の応答ヘッダーを実際に取得し、<strong>A評価の裏に残っている弱点</strong>（採点では見えないもの）も正直に洗い出します。実測は 2026年12月12日に、<code>curl</code>・securityheaders.com・hstspreload.org で行いました。
      </p>

      <h2>① Content-Security-Policy（CSP）- XSS の最後の砦</h2>
      <p>
        最重要のヘッダ。「このページが読み込み・実行できるリソースの出所」をブラウザに宣言します。<Link href="/learn/security/xss">XSS</Link> 対策の本丸が出力時エスケープなのは前提として、<strong>もしエスケープが破れた時の最後の砦</strong>がこの CSP です。
      </p>
      <p>
        本サイトの実装例（<code>next.config.ts</code> から抜粋）：
      </p>
      <pre><code>{`Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com ...;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: ...;
  font-src 'self' data:;
  connect-src 'self' https://vitals.vercel-insights.com ...;
  frame-src 'self' ...;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests`}</code></pre>
      <p>
        各ディレクティブの役割：
      </p>
      <table>
        <thead>
          <tr>
            <th>ディレクティブ</th>
            <th>意味</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>default-src 'self'</code></td>
            <td>未指定の他ディレクティブのフォールバック。同一オリジンのみ</td>
          </tr>
          <tr>
            <td><code>script-src</code></td>
            <td>JavaScript の出所制限。ここが最重要</td>
          </tr>
          <tr>
            <td><code>style-src</code></td>
            <td>CSSの出所制限</td>
          </tr>
          <tr>
            <td><code>img-src</code></td>
            <td>画像の出所制限</td>
          </tr>
          <tr>
            <td><code>connect-src</code></td>
            <td><code>fetch</code>/XHR/WebSocketの宛先制限</td>
          </tr>
          <tr>
            <td><code>frame-src</code></td>
            <td>iframe で埋め込めるオリジン</td>
          </tr>
          <tr>
            <td><code>object-src 'none'</code></td>
            <td>Flash等プラグインを完全禁止（推奨）</td>
          </tr>
          <tr>
            <td><code>base-uri 'self'</code></td>
            <td><code>{'<base>'}</code> タグの改ざん攻撃を防止</td>
          </tr>
          <tr>
            <td><code>form-action 'self'</code></td>
            <td>フォーム送信先を自オリジンに限定</td>
          </tr>
          <tr>
            <td><code>frame-ancestors 'none'</code></td>
            <td>このページの iframe 埋め込み禁止（クリックジャッキング対策）</td>
          </tr>
          <tr>
            <td><code>upgrade-insecure-requests</code></td>
            <td>http:// リソースを自動で https:// に書き換え</td>
          </tr>
        </tbody>
      </table>

      <h3>CSP の難所: 'unsafe-inline'</h3>
      <p>
        本来 CSP の真価は <code>{"'unsafe-inline'"}</code> を排除することにあります。<code>{'<script>...</script>'}</code> や <code>onclick="..."</code> のようなインライン JS を全て禁止すると、XSS で <code>script</code> タグを注入されても実行できなくなる。
      </p>
      <p>
        ただし React/Next.js のようなフレームワークは<strong>初期ハイドレーション用に必ずインライン script を出す</strong>ため、<code>{"'unsafe-inline'"}</code> を許可しないと動きません。回避策は2つ：
      </p>
      <ul>
        <li>
          <strong>nonce 方式</strong>: リクエストごとにランダムな nonce を発行、許可されたインライン script にだけ <code>nonce="..."</code> を付ける。動的レンダリングが必須になり、CDN キャッシュが効かなくなる
        </li>
        <li>
          <strong>hash 方式</strong>: 許可するインライン script の SHA256 ハッシュを CSP に書く。スクリプト内容が変わるたびに更新が必要
        </li>
      </ul>
      <p>
        本サイトは「Vercel 無料枠で静的化を温存」という運用要件から、<code>{"'unsafe-inline'"}</code> 許容の構成を選択。代わりに <code>frame-ancestors 'none'</code>, <code>object-src 'none'</code>, <code>base-uri 'self'</code> など他の防御を厚くしてA評価を取っています。
      </p>
      <p>
        CSP の中身をディレクティブごとに確かめたいときは、<Link href="/tools/csp-evaluator">CSP Evaluator</Link> に貼り付けてください。<code>{"'unsafe-inline'"}</code> の扱い、default-src を引き継がない <code>base-uri</code>・<code>frame-ancestors</code>・<code>form-action</code> の書き忘れ、複数のヘッダーに分かれた CSP の実際の効き方を判定します。
      </p>
      <blockquote>
        <p>
          ⚠ A+評価を取るには nonce/hash 方式が必須。「セキュリティ最高ランク」と「静的化による高速 + 低コスト」のトレードオフはサービスの性質で判断します。
        </p>
      </blockquote>

      <h3>実体験：Security Headers Analyzer を作りながら気付いたこと</h3>
      <p>
        本サイトの <Link href="/tools/security-headers">Security Headers Analyzer</Link> を作る中で自サイトのヘッダーも採点していたのですが、一番苦労したのはやはり CSP でした。他のヘッダーは「このヘッダーを設定すればこの項目が改善する」という比較的分かりやすいものが多い一方、CSP はサイトで何を読み込んでいるかによって設定内容が変わるため、単純に厳しい設定を入れればいいわけではありませんでした。
      </p>
      <p>
        実際に一度、厳しめの CSP を設定してみたところ、今まで普通に動いていた外部スクリプトの読み込みがブロックされてしまったことがあります。ブラウザのコンソールに CSP 違反のエラーが並び、「セキュリティを強くしただけなのにサイトが壊れるのか」と実感しました。そこから、<code>default-src</code> だけを厳しくするのではなく、<code>script-src</code>・<code>style-src</code>・<code>connect-src</code> それぞれが何を許可しているのかを理解する必要があると分かりました。セキュリティヘッダーは<strong>「チェックを全部緑にするための設定」ではなく、実際のサイト構成を理解した上で設定するもの</strong>だと、手を動かして初めて実感した部分です。
      </p>
      <p>
        この一件があってから、CSP を変更するときは後述する<strong>「段階的導入のコツ」</strong>で紹介している <code>Content-Security-Policy-Report-Only</code> を先に試し、コンソールや違反レポートで「何が実際に読み込まれているか」を確認してから本番の CSP に反映する、という手順を踏むようになりました。いきなり本番に厳しい設定を入れて壊す、という同じ失敗を繰り返さないための習慣です。
      </p>

      <h2>② Strict-Transport-Security（HSTS）- HTTPS 強制</h2>
      <p>
        ブラウザに「このサイトは今後 HTTPS でしか接続するな」と命令するヘッダ。MITM 攻撃や HTTP→HTTPS リダイレクトの隙間を突く攻撃を防ぎます。
      </p>
      <pre><code>{`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`}</code></pre>
      <table>
        <thead>
          <tr>
            <th>パラメータ</th>
            <th>意味</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>max-age=63072000</code></td>
            <td>2年間（秒数）。ブラウザがこのサイトをHTTPS強制と覚える期間</td>
          </tr>
          <tr>
            <td><code>includeSubDomains</code></td>
            <td>サブドメインも HTTPS 必須にする</td>
          </tr>
          <tr>
            <td><code>preload</code></td>
            <td><a href="https://hstspreload.org/" target="_blank" rel="noopener noreferrer">hstspreload.org</a> のリストへの登録に同意する宣言。<strong>書くだけでは登録されない</strong>（後述の実測を参照）</td>
          </tr>
        </tbody>
      </table>
      <p>
        重要な注意：<strong>HSTS を設定するとロールバック困難</strong>です。max-age が長期間（2年）の間、ブラウザは強制的に HTTPS を使うので、間違えて全サブドメインに <code>includeSubDomains</code> を効かせると、HTTP 専用の社内ツールが繋がらなくなる事故が起きえます。<strong>本番投入前に短い max-age で慣らし、徐々に伸ばすのが鉄則</strong>。
      </p>

      <h2>③ X-Frame-Options - クリックジャッキング対策</h2>
      <p>
        他サイトの iframe にこのページを埋め込まれることを防ぎます。クリックジャッキング（透明な iframe を上に重ねてユーザーに気付かせず操作させる攻撃）対策。
      </p>
      <pre><code>{`X-Frame-Options: DENY`}</code></pre>
      <p>
        値の選択肢：
      </p>
      <ul>
        <li><code>DENY</code>: 全てのサイトから iframe 埋め込み禁止（推奨）</li>
        <li><code>SAMEORIGIN</code>: 同一オリジンのみ iframe 埋め込み許可</li>
        <li><code>ALLOW-FROM uri</code>: 特定オリジンを許可（<strong>廃止済み</strong>。現在の主要ブラウザは無視するので、書いても保護されない。特定オリジンだけ許可したいなら CSP の <code>frame-ancestors</code> を使う）</li>
      </ul>
      <p>
        <code>X-Frame-Options</code> と CSP の <code>frame-ancestors</code> は機能的に重複しており、現代では CSP 側が主流。ただし<strong>古いブラウザ互換</strong>のために両方設定するのが慣例で、本サイトも両方入れています。
      </p>

      <h2>④ X-Content-Type-Options - MIME スニッフィング無効化</h2>
      <pre><code>{`X-Content-Type-Options: nosniff`}</code></pre>
      <p>
        ブラウザは時として「サーバが返した Content-Type を信用せず、内容から型を推測する」MIME スニッフィングを行います。これが脆弱性につながります：
      </p>
      <ul>
        <li>サーバが画像 (<code>image/png</code>) として返したファイルが、内容に JS が混入していると、ブラウザが「これは JS だ」と判断して実行</li>
        <li>ユーザーがアップロードした画像が実は JS で、攻撃成立</li>
      </ul>
      <p>
        <code>nosniff</code> を付けると<strong>「Content-Type を信じる、推測しない」</strong>挙動になり、この攻撃面が消えます。<strong>無設定で困ることはまずない</strong>ので、必ず付けるべきヘッダ。
      </p>

      <h2>⑤ Referrer-Policy - リファラ漏洩制御</h2>
      <p>
        外部サイトに遷移した時に <code>Referer</code> ヘッダで「どこから来たか」をどこまで伝えるかを制御します。プライバシーと機能性のバランスが論点。
      </p>
      <pre><code>{`Referrer-Policy: strict-origin-when-cross-origin`}</code></pre>
      <p>
        主な値：
      </p>
      <table>
        <thead>
          <tr>
            <th>値</th>
            <th>挙動</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>no-referrer</code></td>
            <td>常にRefererを送らない（最強プライバシー、Analyticsで参照元不明に）</td>
          </tr>
          <tr>
            <td><code>strict-origin-when-cross-origin</code></td>
            <td>同一オリジンならフルパス、別オリジンならオリジンのみ。<strong>現代ブラウザ既定</strong>かつ推奨</td>
          </tr>
          <tr>
            <td><code>same-origin</code></td>
            <td>別オリジンには一切送らない</td>
          </tr>
          <tr>
            <td><code>unsafe-url</code></td>
            <td>常にフルURLを送る（避けるべき）</td>
          </tr>
        </tbody>
      </table>
      <p>
        URL にトークンやセッション ID が入る可能性があるなら、<strong>厳格な値にしてリファラ経由の漏洩を防ぐ</strong>のが基本。
      </p>

      <h2>⑥ Permissions-Policy - ブラウザAPI制限</h2>
      <p>
        旧称 Feature-Policy。「カメラ・マイク・位置情報など機微なAPIを、このサイト/iframeから使用可能にするか」を宣言します。
      </p>
      <pre><code>{`Permissions-Policy:
  camera=(),
  microphone=(),
  geolocation=(),
  browsing-topics=(),
  interest-cohort=(),
  payment=(),
  usb=()`}</code></pre>
      <p>
        <code>()</code>（空）は「どこからも使用不可」の意味。本サイトは静的ツール集なので、これらのAPIを一切必要としないので全部閉じています。
      </p>
      <p>
        特に注目すべき項目：
      </p>
      <ul>
        <li>
          <code>browsing-topics=()</code> / <code>interest-cohort=()</code>: Google が推進した広告ターゲティング技術（Topics API / FLoC）を無効化する指定。ただし FLoC はすでに打ち切られ、Topics API も 2025年11月に Chrome が廃止を表明しました（Chrome 144 で非推奨、150 で削除予定。この2つの指定自体も削除される予定）。本サイトのヘッダーにも残っていますが、今後は書いても効果のない項目になります
        </li>
        <li>
          <code>camera=()</code> / <code>microphone=()</code>: 不要なら必ず無効化。XSS された時に勝手にカメラを起動される攻撃を防ぐ
        </li>
      </ul>

      <h2>⑦ X-DNS-Prefetch-Control - DNSプリフェッチ</h2>
      <pre><code>{`X-DNS-Prefetch-Control: on`}</code></pre>
      <p>
        ページ内のリンク先ホスト名の DNS 解決を、ユーザーがクリックする前にブラウザに先回りさせる設定。<strong>セキュリティではなく速度のためのヘッダ</strong>で、securityheaders.com の採点対象にも入っていません（後述の実測では、採点対象は6ヘッダーでした）。本サイトは <code>next.config.ts</code> で明示的に設定しています。
      </p>
      <p>
        プライバシー重視なら <code>off</code> もあり（DNS クエリで興味関心が漏れる懸念）。本サイトは外部リンクが少ないので <code>on</code> でデフォルトの体験を優先しています。
      </p>

      <h2>「設定しない」べきヘッダもある</h2>

      <h3>X-XSS-Protection（廃止）</h3>
      <p>
        昔は <code>X-XSS-Protection: 1; mode=block</code> が推奨されていましたが、ブラウザ側のヒューリスティック（XSS Auditor）自体が情報漏えいの原因になりうることや、回避方法が広く知られていることから、Chrome は 2019年の Chrome 78 で削除しました（Edge も先に廃止、Firefox は元々未実装）。<strong>無くてOK、CSPで防御</strong>。
      </p>

      <h3>Server / X-Powered-By</h3>
      <p>
        サーバ実装情報を漏らすヘッダ（<code>Server: nginx/1.18.0</code> など）。攻撃者にバージョン依存の脆弱性を狙う手がかりを与えるので、<strong>削除する</strong>のがベストプラクティス。Next.js は <code>poweredByHeader: false</code> で明示的に切れます。
      </p>

      <h2>Cookie のセキュリティ属性も合わせて</h2>
      <p>
        ヘッダ群とは別ですが、Cookie のセキュリティ属性も同じレイヤーで対策します。詳しくは <Link href="/tools/cookie-parser">HTTP Cookie Parser</Link> ツールで属性可視化できますが、要点は3つ：
      </p>
      <ul>
        <li><code>Secure</code>: HTTPS でのみ送信</li>
        <li><code>HttpOnly</code>: JS から読めない（<Link href="/learn/security/xss">XSS</Link> での Cookie 窃取を防止）</li>
        <li><code>SameSite=Lax</code>（または <code>Strict</code>）: クロスサイトでの自動送信を制限（<Link href="/learn/security/csrf">CSRF</Link>対策）</li>
      </ul>

      <h2>実測: secutils.jp の「A評価」を分解する</h2>
      <p>
        ここまでの説明を、本サイトの本番環境に当てはめて確かめます。securityheaders.com の判定結果は次のとおりでした（2026年12月12日）。
      </p>
      <pre><code>{`Security Report Summary:  A
Headers:  Content-Security-Policy  Permissions-Policy  Referrer-Policy
          Strict-Transport-Security  X-Content-Type-Options  X-Frame-Options
Grade capped at A, please see warnings below.
Warnings:
  Content-Security-Policy  This policy contains 'unsafe-inline'
                           which is dangerous in the script-src directive.`}</code></pre>
      <p>
        ここから分かるのは次の3点です。
      </p>
      <ul>
        <li>
          <strong>採点対象は6ヘッダー</strong>: CSP・Permissions-Policy・Referrer-Policy・HSTS・X-Content-Type-Options・X-Frame-Options。本サイトが返している <code>X-DNS-Prefetch-Control</code> は採点に関係しません
        </li>
        <li>
          <strong>A+ にならない理由は1つだけ</strong>: 「Grade capped at A（A で頭打ち）」の原因は、上で説明した <code>script-src</code> の <code>{"'unsafe-inline'"}</code> です。6ヘッダーがそろっていても、この1点で上限が決まります
        </li>
        <li>
          <strong>次に来るヘッダーも表示される</strong>: 「Upcoming Headers」として <code>Cross-Origin-Opener-Policy</code>・<code>Cross-Origin-Embedder-Policy</code>・<code>Cross-Origin-Resource-Policy</code> が挙がっていました。本サイトはまだ設定していません
        </li>
      </ul>

      <h3>採点には出ない弱点1: HSTS の preload は「宣言しただけ」</h3>
      <p>
        本サイトの HSTS には <code>preload</code> が付いていますが、hstspreload.org の API で登録状況を確認すると、結果は次のとおりでした。
      </p>
      <pre><code>{`$ curl "https://hstspreload.org/api/v2/status?domain=secutils.jp"
{ "name": "secutils.jp", "status": "unknown", ... }

$ curl "https://hstspreload.org/api/v2/preloadable?domain=secutils.jp"
{ "errors": [], "warnings": [] }`}</code></pre>
      <p>
        <code>status: unknown</code> は「リストに登録されていない（申請もされていない）」という意味です。一方で <code>preloadable</code> のエラーは0件なので、条件は満たしています。<strong><code>preload</code> はリストへの登録に同意する宣言にすぎず、hstspreload.org で申請しない限りブラウザには組み込まれません</strong>。
      </p>
      <p>
        登録されていないと何が起きるかは、<code>http://</code> でアクセスすると分かります。
      </p>
      <pre><code>{`$ curl -I http://secutils.jp/
HTTP/1.0 308 Permanent Redirect
Location: https://secutils.jp/`}</code></pre>
      <p>
        初めて訪れるブラウザ（まだ HSTS を覚えていないブラウザ）は、最初の1回だけ暗号化されていない HTTP で接続し、そこで HTTPS へ転送されます。この最初の1回は経路上で改ざんされる余地があります。preload リストに載ると、ブラウザは最初から HTTPS で接続するので、この隙間がなくなります。ただし登録すると取り消しに数か月かかり、サブドメインもすべて HTTPS 必須になるので、申請は慎重に判断します。
      </p>

      <h3>採点には出ない弱点2: 許可リストが長い CSP</h3>
      <p>
        本サイトの <code>script-src</code> には、広告配信のためのドメインが10個以上並び、<code>https://*.googlesyndication.com</code> のようなワイルドカードも含まれています。許可したドメインのどこかに「任意の JavaScript を返せる仕組み」があると、XSS の攻撃者はそれを踏み台に CSP をすり抜けられます。Google の研究チームも、ドメインの許可リスト型の CSP は回避されやすく、nonce や hash を使う方式（strict CSP）の方が効果的だと報告しています。採点では「A」でも、CSP の実際の強さは許可リストの長さで変わる、という点は覚えておく価値があります。
      </p>

      <h3>その他、応答ヘッダーから読み取れること</h3>
      <table>
        <thead>
          <tr>
            <th>実際の応答</th>
            <th>読み取れること</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>Server: Vercel</code></td>
            <td>ホスティング先は分かるが、バージョン番号は出ていない。攻撃の手がかりになるのはバージョンなので、この程度なら影響は小さい</td>
          </tr>
          <tr>
            <td><code>X-Powered-By</code> なし</td>
            <td>使っているフレームワーク（Next.js）は応答ヘッダーからは読み取れない</td>
          </tr>
          <tr>
            <td><code>Access-Control-Allow-Origin: *</code></td>
            <td>どのサイトの JavaScript からもページを読み込める。Cookie などの認証情報は送られない設定なので、誰でも見られる公開ページなら問題ないが、ログインが必要なページでは避けるべき設定（詳しくは <Link href="/learn/security/cors-same-origin">CORS の解説</Link>）</td>
          </tr>
          <tr>
            <td><code>X-Vercel-Cache: PRERENDER</code></td>
            <td>ビルド時に作った静的なページを配信している。<code>{"'unsafe-inline'"}</code> を許容してまで静的化を残した理由がここに表れている</td>
          </tr>
        </tbody>
      </table>
      <p>
        自分のサイトでも、<code>curl -I https://自分のドメイン/</code> で応答ヘッダーを一覧し、securityheaders.com の判定と見比べると、「採点されている部分」と「採点されていない部分」を分けて把握できます。本サイトの <Link href="/tools/security-headers">Security Headers Analyzer</Link> に応答ヘッダーを貼り付けても、同じように確認できます。
      </p>

      <h2>導入手順とテスト</h2>
      <p>
        どこに書くか：
      </p>
      <ul>
        <li>
          <strong>Next.js</strong>: <code>next.config.ts</code> の <code>headers()</code> で
        </li>
        <li>
          <strong>Express</strong>: <a href="https://helmetjs.github.io/" target="_blank" rel="noopener noreferrer">helmet</a> ミドルウェア
        </li>
        <li>
          <strong>Nginx / Apache</strong>: 各設定ファイルで <code>add_header</code> / <code>Header set</code>
        </li>
        <li>
          <strong>Cloudflare / Vercel / Netlify</strong>: ダッシュボード or 設定ファイル
        </li>
      </ul>
      <p>
        テストは2ステップ：
      </p>
      <ol>
        <li>
          <a href="https://securityheaders.com" target="_blank" rel="noopener noreferrer">securityheaders.com</a> でグレード確認（A以上が目安）
        </li>
        <li>
          <a href="https://csp-evaluator.withgoogle.com/" target="_blank" rel="noopener noreferrer">CSP Evaluator</a>（Google）で CSP の弱点をピンポイント分析
        </li>
      </ol>
      <p>
        どちらも無料。設定変更のたびにチェックする習慣を付けると、CSP デプロイ事故が減ります。
      </p>

      <h2>段階的導入のコツ</h2>
      <p>
        いきなり厳格なCSPを本番投入すると、サイトが壊れて顧客に迷惑をかける可能性があります。<strong>Report-Only モード</strong>から始めるのが定石：
      </p>
      <pre><code>{`Content-Security-Policy-Report-Only: ...`}</code></pre>
      <p>
        このヘッダはブロックせずに違反だけレポートさせる。1〜2週間運用してログを見て、本来許可すべきリソースを特定してから本番モードに切り替えます。
      </p>
      <p>
        HSTS も同様に、<code>max-age</code> を最初は短く（数時間 → 数日 → 数ヶ月 → 2年）と段階的に伸ばすのが安全。
      </p>

      <h2>まとめ: 最小構成のテンプレート</h2>
      <p>
        新規サイトの初期設定として、最低限これを入れれば securityheaders.com で A評価を狙えます：
      </p>
      <pre><code>{`Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data:;
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'none'

Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()`}</code></pre>
      <p>
        7行のヘッダ追加で、<strong>XSS / クリックジャッキング / MIMEスニッフィング / リファラ漏洩 / 機微API濫用 / HTTPダウングレード</strong> 全てに対する基礎防御が成立します。
      </p>

      <h2>おわりに</h2>
      <p>
        セキュリティヘッダは<strong>「コード変更ほぼゼロで A 評価が取れる」</strong>コスパ最強の対策です。<Link href="/learn/security/owasp-top-10">OWASP Top 10:2025 の A02（Security Misconfiguration）</Link>を一発で改善できる、見過ごせない打ち手。
      </p>
      <p>
        本サイトの <Link href="/tools/http-status">HTTP Status Code Reference</Link> や <Link href="/tools/cookie-parser">HTTP Cookie Parser</Link> で関連ヘッダの動作を確認できます。設定後は securityheaders.com でグレードチェックする習慣を付けてください。
      </p>
      <p>
        関連: <Link href="/learn/security/xss">XSS の基礎と防御</Link> / <Link href="/learn/security/csrf">CSRF の仕組みと対策</Link> / <Link href="/learn/network/https-tls">HTTPS と TLS の仕組み</Link>
      </p>
    </ArticleLayout>
  );
}
