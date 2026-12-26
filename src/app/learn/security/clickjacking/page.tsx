import Link from "next/link";
import {
  ArticleFaq,
  Checklist,
  Code,
  KeyPoints,
  OperatorNote,
  ReadingLayout,
  Sources,
  TryTool,
  Verified,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";

/* =======================================================================
   クリックジャッキング（2026-12-26 作り直し）
   ・実験: ローカルに「埋め込まれる側」(3010) と「攻撃者役」(3011) を立て、Chrome 159 で
     ヘッダー違いの8パターンを iframe で読み込んだ結果を記載（実験スクリプトはリポジトリ外）。
   ・主要サイトのヘッダーは 2026-12-26 に curl で取得。トップページに無い＝脆弱 ではないので、
     金融機関などを名指しせず集計だけ載せる。名前を出すのはログイン画面などで保護を確認できた例のみ。
   ・旧版の誤り: ALLOW-FROM を「サポート不十分」→現行ブラウザは無視（実験で埋め込めた）。
     チェックリストの「重大操作に CAPTCHA」は本文の「本人がクリックするので CAPTCHA も突破される」と矛盾→削除。
     Double-clickjacking を「ダイアログ差し替え」としていた→ iframe を使わない手口で frame-ancestors では防げない、に訂正。
   ======================================================================= */

const article = getArticle("security", "clickjacking")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={["http-security-headers", "csrf", "xss", "cors-same-origin"]}
      lede={
        <p>
          クリックジャッキングの対策は、レスポンスヘッダーを1行足すだけで済みます。ただし、書き方を1つ間違えると、設定したつもりで何も守られていない状態になります。この記事では、ヘッダーの付け方を8通りに変えて実際にブラウザで埋め込みを試した結果をもとに、効く設定と効かない設定を見分けられるようにします。
        </p>
      }
    >
      <KeyPoints>
        <li>
          クリックジャッキングは、正規のサイトを透明な iframe で重ね、被害者本人に重要なボタンを押させる攻撃です。本人がクリックするので、確認ダイアログや CAPTCHA では止まりません。
        </li>
        <li>
          対策の本命は <code>Content-Security-Policy: frame-ancestors</code> です。<code>X-Frame-Options</code> は併用してよいものの、両方あると CSP の値が優先されます。手元の実験でも、X-Frame-Options が <code>DENY</code> でも CSP が許可していれば表示されました。
        </li>
        <li>
          <code>X-Frame-Options: ALLOW-FROM</code> は現行のブラウザに無視され、何も守りません。iframe を使わない Double-clickjacking には、ヘッダーとは別の対策が必要です。
        </li>
      </KeyPoints>

      <h2>クリックジャッキングとは</h2>
      <p>
        <strong>クリックジャッキング（Clickjacking）</strong>は、攻撃者のページの上に正規のサイトを透明な iframe で重ね、被害者が「攻撃者のページのボタンを押した」と思っている裏で、正規のサイトのボタンを押させる攻撃です。見た目と実際の操作をずらす攻撃の総称を <strong>UI リドレッシング（UI Redressing）</strong>と呼び、クリックジャッキングはその代表例です。
      </p>
      <p>
        被害者が正規のサイトにログインしたままだと、SNS のフォロー、設定画面での「公開範囲を全体に変更」、連携アプリの承認など、ボタン1つで完了する操作を本人の手で実行してしまいます。
      </p>
      <p>攻撃者のページは、たとえば次のような作りです。</p>
      <Code label="攻撃者のページ（仕組みを見るための最小の例）" tone="bad">
        {`<style>
  iframe {
    position: absolute; top: 0; left: 0;
    width: 100%; height: 100%;
    opacity: 0.001;   /* ほぼ透明にして重ねる */
    z-index: 2;
  }
  .lure { position: absolute; top: 280px; left: 420px; z-index: 1; }
</style>

<button class="lure">無料ガチャを引く</button>
<!-- 正規サイトの設定画面。「公開する」ボタンが .lure と同じ位置に来るよう調整してある -->
<iframe src="https://victim.example/settings/privacy"></iframe>`}
      </Code>
      <p>
        被害者には「無料ガチャを引く」ボタンしか見えません。クリックは手前の透明な iframe に届き、正規のサイトの「公開する」ボタンが押されます。
      </p>
      <p>
        <Link href="/learn/security/csrf">CSRF</Link> と似ていますが、CSRF は攻撃者のページがリクエストを勝手に送るのに対し、クリックジャッキングは<strong>被害者本人に正規の画面を操作させる</strong>点が違います。正規の画面をそのまま使うため、CSRF トークンも、「本当に実行しますか？」という確認ダイアログも、CAPTCHA も、本人が通過してしまいます。
      </p>

      <h2>ヘッダーを8通りに変えて、実際に埋め込んでみた</h2>
      <p>
        防御の効き方を確かめるため、手元に2つのサーバーを立てました。1つは、ヘッダーだけを変えたページを返す「埋め込まれる側」（<code>localhost:3010</code>）です。もう1つは、それを iframe で読み込む「攻撃者役」（<code>localhost:3011</code>）です。ポートが違うので、ブラウザから見ると別のオリジンです。比較のため、本サイト（secutils.jp）も同じページから読み込みました。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表1　レスポンスヘッダーと、別オリジンの iframe に表示されたかどうか</caption>
        <thead>
          <tr>
            <th scope="col">埋め込まれる側のヘッダー</th>
            <th scope="col">結果</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">なし</th>
            <td data-label="結果">表示された</td>
          </tr>
          <tr>
            <th scope="row">
              <code>X-Frame-Options: DENY</code>
            </th>
            <td data-label="結果">ブロック</td>
          </tr>
          <tr>
            <th scope="row">
              <code>X-Frame-Options: SAMEORIGIN</code>
            </th>
            <td data-label="結果">ブロック</td>
          </tr>
          <tr>
            <th scope="row">
              <code>X-Frame-Options: ALLOW-FROM http://localhost:3011</code>
            </th>
            <td data-label="結果">
              <strong>表示された</strong>（ヘッダーごと無視された）
            </td>
          </tr>
          <tr>
            <th scope="row">
              <code>CSP: frame-ancestors &apos;none&apos;</code>
            </th>
            <td data-label="結果">ブロック</td>
          </tr>
          <tr>
            <th scope="row">
              <code>CSP: frame-ancestors http://localhost:3011</code>
            </th>
            <td data-label="結果">表示された（許可したオリジンなので正しい動き）</td>
          </tr>
          <tr>
            <th scope="row">
              <code>X-Frame-Options: DENY</code> と<br />
              <code>CSP: frame-ancestors http://localhost:3011</code>
            </th>
            <td data-label="結果">
              <strong>表示された</strong>（CSP が優先された）
            </td>
          </tr>
          <tr>
            <th scope="row">
              secutils.jp（<code>frame-ancestors &apos;none&apos;</code> と <code>DENY</code>）
            </th>
            <td data-label="結果">ブロック</td>
          </tr>
        </tbody>
      </table>
      <Verified when="2026年12月26日" env="Windows の Google Chrome 159">
        <p>
          ブロックされた iframe は、中身の代わりにブラウザのエラー表示（灰色の枠と文書のアイコン）になりました。表示されたものは、埋め込まれる側のページの文字（「表示された: /none」など）がそのまま見えました。ほかのブラウザでは試していません。
        </p>
      </Verified>
      <p>この結果から、実務で気をつけるべき点が2つ分かります。</p>
      <ul>
        <li>
          <strong>ALLOW-FROM は「設定したのに守られていない」状態を作ります。</strong>MDN は、ALLOW-FROM を廃止された値とし、現行のブラウザはこの値を含むヘッダーを丸ごと無視すると説明しています。実験でも、指定したオリジンに限らず埋め込めました。古い設定例を写したサーバーに残っていないか確認してください。
        </li>
        <li>
          <strong>2つのヘッダーの値が食い違うと、CSP が勝ちます。</strong>X-Frame-Options に <code>DENY</code> と書いてあっても、CSP の <code>frame-ancestors</code> が許可していれば表示されます。CDN やフレームワークがそれぞれ違う値を付けていると、意図しない方の値が効くことがあります。
        </li>
      </ul>

      <h2>防御1: CSP の frame-ancestors（本命）</h2>
      <p>
        <code>Content-Security-Policy</code> ヘッダーの <code>frame-ancestors</code> ディレクティブで、このページを iframe などに埋め込んでよい親のオリジンを指定します。ブラウザは表示する前にこれを確かめ、許可されていなければ描画しません。
      </p>
      <Code label="frame-ancestors の書き方" tone="good">
        {`# どこからも埋め込ませない（埋め込みが不要なサイトはこれ）
Content-Security-Policy: frame-ancestors 'none'

# 同じオリジンからだけ許可
Content-Security-Policy: frame-ancestors 'self'

# 特定の提携先にも許可（ワイルドカードの * は使わない）
Content-Security-Policy: frame-ancestors 'self' https://partner.example`}
      </Code>
      <p>
        X-Frame-Options と違い、複数のオリジンを並べられます。また、iframe が何重にも入れ子になっている場合、<code>frame-ancestors</code> は<strong>すべての祖先</strong>が条件を満たすかを確かめます。
      </p>
      <p>
        注意点は、<strong>HTML の <code>&lt;meta http-equiv=&quot;Content-Security-Policy&quot;&gt;</code> に書いても効かない</strong>ことです。CSP Level 3 の仕様は、<code>frame-ancestors</code> を meta 要素では使えないディレクティブとしています。必ず HTTP のレスポンスヘッダーで返してください。
      </p>
      <p>本サイトは Next.js の設定ファイルで、全ページに次の2つを付けています。</p>
      <Code label="next.config.ts（本サイトの設定から該当部分を抜粋）">
        {`const cspDirectives = [
  // ……ほかのディレクティブ……
  "frame-ancestors 'none'",
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspDirectives.join("; ") },
  { key: "X-Frame-Options", value: "DENY" },
  // ……
];`}
      </Code>

      <h2>防御2: X-Frame-Options（古いブラウザ向けの保険）</h2>
      <p>
        <code>X-Frame-Options</code> は frame-ancestors より前からある仕組みで、RFC 7034 にまとめられています。使える値は2つだけと考えてください。
      </p>
      <table className="reading-table">
        <caption>表2　X-Frame-Options の値</caption>
        <thead>
          <tr>
            <th scope="col">値</th>
            <th scope="col">動き</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <code>DENY</code>
            </th>
            <td>どのオリジンからも埋め込めない</td>
          </tr>
          <tr>
            <th scope="row">
              <code>SAMEORIGIN</code>
            </th>
            <td>同じオリジンからだけ埋め込める</td>
          </tr>
          <tr>
            <th scope="row">
              <code>ALLOW-FROM uri</code>
            </th>
            <td>廃止。現行のブラウザはヘッダーごと無視する（表1の実験のとおり）</td>
          </tr>
        </tbody>
      </table>
      <p>
        こちらも meta 要素に書いても効きません。frame-ancestors に対応していない古いブラウザへの保険として、<strong>frame-ancestors と同じ意味の値</strong>（<code>&apos;none&apos;</code> なら <code>DENY</code>、<code>&apos;self&apos;</code> なら <code>SAMEORIGIN</code>）をそろえて返すのが安全です。
      </p>

      <h2>主要サイトは実際にどうしているか</h2>
      <p>
        国内でよく使われるサイト20のトップページについて、2026年12月26日にレスポンスヘッダーを取得しました（リダイレクトを追った最終的なページ）。
      </p>
      <table className="reading-table">
        <caption>表3　20サイトのトップページで返されていた埋め込み防止ヘッダー</caption>
        <thead>
          <tr>
            <th scope="col">状態</th>
            <th scope="col">サイト数</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">X-Frame-Options だけ</th>
            <td>9</td>
          </tr>
          <tr>
            <th scope="row">frame-ancestors と X-Frame-Options の両方</th>
            <td>2</td>
          </tr>
          <tr>
            <th scope="row">frame-ancestors だけ</th>
            <td>1</td>
          </tr>
          <tr>
            <th scope="row">どちらもなし</th>
            <td>8</td>
          </tr>
        </tbody>
      </table>
      <p>
        いちばん多いのは、古い方の X-Frame-Options だけを返す形でした。frame-ancestors を使っていたのは3サイトで、そのうち X（旧Twitter）は <code>frame-ancestors &apos;self&apos; https://x.com https://twitter.com</code> のように、旧ドメインからの埋め込みも許可する形で指定していました（ポート番号付きの表記も含む）。複数のオリジンを指定できる frame-ancestors らしい使い方です。
      </p>
      <p>
        「どちらもなし」の8サイトには、金融機関のトップページも含まれていました。ただし、<strong>トップページに付いていないことは、それだけで脆弱という意味ではありません</strong>。ボタン1つで完了する重要な操作がないページなら、埋め込まれても被害は起きにくいからです。実際、トップページには付いていなかったサイトでも、操作がある画面では付いていました。
      </p>
      <table className="reading-table">
        <caption>表4　ログイン画面などで返されていたヘッダー（同日に取得）</caption>
        <thead>
          <tr>
            <th scope="col">ページ</th>
            <th scope="col">トップページ</th>
            <th scope="col">操作がある画面</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Amazon.co.jp のサインイン画面・カート</th>
            <td>なし</td>
            <td>
              <code>X-Frame-Options: SAMEORIGIN</code>
            </td>
          </tr>
          <tr>
            <th scope="row">Yahoo! JAPAN のログイン画面</th>
            <td>
              <code>SAMEORIGIN</code>
            </td>
            <td>
              <code>X-Frame-Options: DENY</code>
            </td>
          </tr>
          <tr>
            <th scope="row">GitHub のログイン画面</th>
            <td>
              <code>deny</code> と <code>&apos;none&apos;</code>
            </td>
            <td>
              <code>X-Frame-Options: deny</code> と <code>frame-ancestors &apos;none&apos;</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        ページごとに必要性を判断して付ける運用もありえます。ただ、付け忘れた画面が1つでもあれば、そこが攻撃に使われます。<strong>迷ったら全ページに <code>frame-ancestors &apos;none&apos;</code>（または <code>&apos;self&apos;</code>）を付け、埋め込みが必要なページだけ許可先を足す</strong>方が漏れが起きません。
      </p>

      <h2>フレームバスティングは、今の Chrome ではそもそも動かない</h2>
      <p>
        ヘッダーによる防御が広まる前は、ページの JavaScript で「自分が iframe の中にいたら、親の画面ごと自分のページに移動する」処理がよく使われました。これを<strong>フレームバスティング（frame busting）</strong>と呼びます。
      </p>
      <Code label="古典的なフレームバスティング" tone="bad">
        {`if (top !== self) {
  top.location = self.location;
}`}
      </Code>
      <p>
        この方法は、攻撃者が iframe に <code>sandbox</code> 属性を付けると無効になる、と昔から言われてきました。sandbox 属性で上位の画面の移動を許可しなければ、<code>top.location</code> への代入が拒否されるからです。実際に試すと、今の Chrome では<strong>sandbox を付けなくても動きませんでした</strong>。
      </p>
      <Verified when="2026年12月26日" env="Windows の Google Chrome 159">
        <p>
          上のスクリプトを入れたページを、別オリジンの攻撃者役のページから iframe で読み込みました。<code>sandbox=&quot;allow-scripts allow-forms&quot;</code> を付けた場合も、<strong>sandbox を付けなかった場合も</strong>、<code>top.location</code> への代入は <code>SecurityError</code> になり、攻撃者役のページはそのまま残りました。
        </p>
      </Verified>
      <p>
        これは Chrome が、別オリジンの iframe が<strong>ユーザーの操作（クリックなど）なしに</strong>上位の画面を移動させることを止めているためです。広告の iframe などが勝手に画面を乗っ取るのを防ぐための制限で、Chrome の機能ページにも載っています。標準仕様ではなく、ブラウザごとに挙動が違う可能性があります。
      </p>
      <p>
        つまり、フレームバスティングは「迂回されうる」どころか、ページを開いた時点では実行すらできないことがあります。クリックジャッキングの対策としては使わず、ヘッダーで防いでください。
      </p>

      <h2>SameSite Cookie は補助になる</h2>
      <p>
        Cookie の <code>SameSite</code> 属性が <code>Lax</code> か <code>Strict</code> なら、別サイトのページに埋め込まれた iframe の中では、その Cookie が送られません。ログインが必要な画面は、iframe の中ではログインしていない状態で表示されるので、重要な操作を押させる攻撃が成り立ちにくくなります。Chrome は、SameSite 属性が付いていない Cookie を <code>Lax</code> として扱います。
      </p>
      <p>
        ただし、これはログインを前提にした画面にしか効きません。ログイン不要の投票やフォーム送信、ブラウザ拡張の画面などは守れません。また、ブラウザによって既定値が違うので、<strong>SameSite は補助で、主役は frame-ancestors</strong>と考えてください。Cookie の属性は <Link href="/tools/cookie-parser">Cookie Parser</Link> で確認できます。
      </p>

      <h2>frame-ancestors では防げない: Double-clickjacking</h2>
      <p>
        2024年12月、セキュリティ研究者の Paulos Yibelo 氏が <strong>DoubleClickjacking</strong> という手口を公開しました。正規のページを iframe に入れずに、<strong>ダブルクリックの1回目と2回目の間で画面を入れ替える</strong>手口です。
      </p>
      <ol>
        <li>攻撃者のページが、被害者に「ダブルクリックしてください」と促すボタンを表示する。</li>
        <li>被害者が押すと、攻撃者のページは新しいウィンドウを開き、元のウィンドウ（<code>window.opener</code>）を、裏で正規のサイトの認可画面などに移動させる。</li>
        <li>
          新しいウィンドウで再びダブルクリックを促す。1回目のクリックの <code>mousedown</code> で新しいウィンドウが閉じ、2回目のクリックは、下から現れた正規のサイトの「許可する」ボタンに当たる。
        </li>
      </ol>
      <p>
        正規のページは iframe に入れられず、ブラウザの通常のウィンドウで開かれます。そのため、<strong>frame-ancestors も X-Frame-Options も働く場面がありません</strong>。発見者のブログでは、OAuth の認可画面などを狙ってアカウントの乗っ取りが可能だった例が報告されています。
      </p>
      <p>
        発見者が挙げている対策は、<strong>重要なボタンを、ユーザーがそのページを実際に操作したと分かるまで押せないようにする</strong>ことです。表示された直後の画面では、マウスの移動やキー入力がまだ起きていないはずだからです。
      </p>
      <Code label="重要なボタンを、ページ上での操作を検知するまで無効にしておく" tone="good">
        {`const button = document.querySelector("#approve");
button.disabled = true;

// このページの上でマウスを動かすか、キーを押したら有効にする
const enable = () => {
  button.disabled = false;
};
window.addEventListener("pointermove", enable, { once: true });
window.addEventListener("keydown", enable, { once: true });`}
      </Code>
      <p>
        OAuth の認可画面、権限の付与、アカウント連携など、1回のクリックで取り返しのつかない操作が完了する画面から優先して入れるとよいでしょう。
      </p>

      <OperatorNote>
        <p>
          Security Headers Analyzer を作るときに、クリックジャッキング対策について調べました。それまでは「悪意のあるサイトにリンクを貼られる」くらいのイメージでしたが、正規のサイトを透明な iframe で埋め込んで、意図しない操作をさせる攻撃だと知って印象に残りました。
        </p>
        <p>
          そこで、secutils 自体が他のサイトに埋め込まれても問題ないのかを考えるようになりました。X-Frame-Options や frame-ancestors で、どこから埋め込めるかを制御できると知り、セキュリティヘッダーは「とりあえず設定しておくもの」ではなく、それぞれに具体的な攻撃の場面があるのだと実感しました。
        </p>
      </OperatorNote>

      <TryTool toolSlug="security-headers" title="自分のサイトのヘッダーを貼り付けて確かめる">
        <p>
          Security Headers Analyzer に、ブラウザの開発者ツールや <code>curl -sI https://あなたのサイト/</code> で取得したレスポンスヘッダーを貼り付けると、X-Frame-Options と CSP の有無や値を一覧で確認できます。ALLOW-FROM が残っていないか、2つの値が食い違っていないかも合わせて見てください。
        </p>
      </TryTool>

      <h2>チェックリスト</h2>
      <Checklist>
        <li>
          すべてのページで <code>Content-Security-Policy: frame-ancestors &apos;none&apos;</code>（または <code>&apos;self&apos;</code>）を、HTTP のレスポンスヘッダーで返している（meta 要素ではない）
        </li>
        <li>
          <code>X-Frame-Options</code> も、frame-ancestors と同じ意味の値（<code>DENY</code> か <code>SAMEORIGIN</code>）で返している
        </li>
        <li>
          <code>X-Frame-Options: ALLOW-FROM</code> が残っていない
        </li>
        <li>CDN・リバースプロキシ・フレームワークが、食い違う値のヘッダーを付けていない</li>
        <li>埋め込みを許可する場合、許可先のオリジンを明示している（<code>*</code> は使わない）</li>
        <li>OAuth の認可や権限付与など、1クリックで完了する重要な画面は、ページ上での操作を検知するまでボタンを無効にしている</li>
        <li>セッション Cookie に <code>SameSite</code> 属性を明示している</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>2026年12月26日に、各ページが公開されていることと、本文に引いた内容を確認しました。</p>
      <Sources
        items={[
          {
            title: "Content Security Policy Level 3（6.4.2 frame-ancestors、3.3 The <meta> element）",
            publisher: "W3C",
            url: "https://www.w3.org/TR/CSP3/",
            note: "frame-ancestors は meta 要素では使えない、X-Frame-Options との関係",
          },
          {
            title: "X-Frame-Options",
            publisher: "MDN Web Docs",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options",
            note: "ALLOW-FROM は廃止され、現行ブラウザはヘッダーごと無視する",
          },
          {
            title: "CSP: frame-ancestors",
            publisher: "MDN Web Docs",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors",
          },
          {
            title: "RFC 7034: HTTP Header Field X-Frame-Options",
            publisher: "IETF",
            url: "https://www.rfc-editor.org/rfc/rfc7034",
          },
          {
            title: "Clickjacking Defense Cheat Sheet",
            publisher: "OWASP",
            url: "https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html",
          },
          {
            title: "Require user gesture for framebusting in cross-origin iframes",
            publisher: "Chrome Platform Status",
            url: "https://chromestatus.com/feature/5851021045661696",
          },
          {
            title: "DoubleClickjacking: A New Era of UI Redressing",
            publisher: "Paulos Yibelo",
            url: "https://www.evil.blog/2024/12/doubleclickjacking-what.html",
            note: "手口と、重要なボタンを操作検知まで無効にする対策",
          },
        ]}
      />
    </ReadingLayout>
  );
}
