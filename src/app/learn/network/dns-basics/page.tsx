import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "dns-basics")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>DNS は「インターネットの電話帳」</h2>
      <p>
        ブラウザに <code>https://secutils.jp</code> と入れると、あなたの PC は「<code>secutils.jp</code> って実際どの IP アドレスにあるの？」を調べないと通信できません。この「ドメイン名 → IP アドレス」の変換を担うのが <strong>DNS（Domain Name System）</strong>です。
      </p>
      <p>
        この記事では、用語（権威サーバー、フルリゾルバ、TTL、A/AAAA/CNAME 等）を整理したうえで、<strong>このサイト secutils.jp を実際に名前解決してみた結果</strong>を使って、教科書の説明が現実の応答でどう見えるかを確かめます。実測は 2026年12月12日に行いました（Windows 標準の <code>nslookup</code> と、Google Public DNS / Cloudflare の DNS over HTTPS の JSON API を使用）。
      </p>

      <h2>名前解決の主役: 4 種類のサーバー</h2>
      <p>
        DNS の世界には役割の違うサーバーが4種類あります。
      </p>
      <ol>
        <li>
          <strong>スタブリゾルバ</strong>: あなたの OS / ブラウザに組み込まれた小さなクライアント。実際の問い合わせはフルリゾルバに丸投げする
        </li>
        <li>
          <strong>フルリゾルバ（キャッシュサーバー）</strong>: 複数の権威サーバーを辿って最終回答を取りに行く。ISP、Google Public DNS（<code>8.8.8.8</code>）、Cloudflare（<code>1.1.1.1</code>）等
        </li>
        <li>
          <strong>権威 DNS サーバー</strong>: あるドメインの「公式回答」を持つ。Route 53、Cloudflare DNS、レジストラが提供する DNS 等
        </li>
        <li>
          <strong>ルート DNS サーバー</strong>: ドメイン名階層の頂点。<code>.com</code> や <code>.jp</code> 等の TLD（Top Level Domain）の場所を教える
        </li>
      </ol>

      <h2>名前解決の流れを、secutils.jp で実際にたどる</h2>
      <p>
        フルリゾルバが裏でやっている「ルート → TLD → 権威」の問い合わせは、<code>nslookup</code> に問い合わせ先のサーバーを指定すれば手で再現できます。以下は実際に実行したコマンドと、応答の要点の抜粋です。
      </p>

      <h3>手順1: ルートサーバーに「.jp の担当は？」と聞く</h3>
      <pre><code>{`> nslookup -type=NS jp. a.root-servers.net
Address:  198.41.0.4          ← a.root-servers.net

jp  nameserver = a.dns.jp
jp  nameserver = b.dns.jp
  …（c〜h まで計 8 台）`}</code></pre>
      <p>
        ルートサーバーは <code>secutils.jp</code> の IP アドレスを知りません。知っているのは「<code>.jp</code> は <code>a.dns.jp</code>〜<code>h.dns.jp</code> の 8 台が担当している」ということだけです。この「ここから先はあちらへ」という応答を<strong>委任（delegation）</strong>と呼びます。
      </p>

      <h3>手順2: .jp のサーバーに「secutils.jp の担当は？」と聞く</h3>
      <pre><code>{`> nslookup -type=NS secutils.jp. a.dns.jp
Address:  203.119.1.1         ← a.dns.jp

secutils.jp  nameserver = ns1.xdomain.ne.jp
secutils.jp  nameserver = ns2.xdomain.ne.jp
secutils.jp  nameserver = ns3.xdomain.ne.jp`}</code></pre>
      <p>
        <code>.jp</code> のサーバーも IP アドレスは返さず、「<code>secutils.jp</code> の担当（権威サーバー）は <code>ns1〜ns3.xdomain.ne.jp</code>」と委任します。secutils.jp はドメインを XServerドメインで取得し、権威 DNS もそこに置いているので、ここで XServer 側のサーバー名が出てきます。
      </p>

      <h3>手順3: 権威サーバーに「secutils.jp の A レコードは？」と聞く</h3>
      <pre><code>{`> nslookup -type=A secutils.jp. ns1.xdomain.ne.jp

Name:     secutils.jp
Address:  216.198.79.1`}</code></pre>
      <p>
        3 回目でようやく IP アドレスが返りました。これがサイトのホスティング先（Vercel）の IP アドレスです。普段は 1 回の問い合わせで答えが返ってくるように見えますが、それはフルリゾルバがこの 3 段の旅を代わりにやり、結果をキャッシュしているからです。
      </p>

      <h2>secutils.jp のレコードを全部引いてみる</h2>
      <p>
        Google Public DNS（<code>dns.google</code>）にレコードの種類ごとに問い合わせた結果です。「ある」レコードだけでなく「ない」レコードからも、そのドメインの運用が読み取れます。
      </p>
      <table>
        <thead>
          <tr>
            <th>種類</th>
            <th>実際の応答</th>
            <th>読み取れること</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>A</strong></td>
            <td><code>216.198.79.1</code>（TTL 3600）</td>
            <td>IPv4 でのアクセス先。キャッシュしてよい時間は 1 時間</td>
          </tr>
          <tr>
            <td><strong>AAAA</strong></td>
            <td>なし（SOA だけが返る）</td>
            <td>IPv6 のアドレスを登録していない。IPv6 だけの環境からは直接届かない</td>
          </tr>
          <tr>
            <td><strong>NS</strong></td>
            <td><code>ns1/ns2/ns3.xdomain.ne.jp</code></td>
            <td>権威サーバーが 3 台。1 台が落ちても名前解決は続く</td>
          </tr>
          <tr>
            <td><strong>SOA</strong></td>
            <td><code>ns1.xdomain.ne.jp. root.xdomain.ne.jp. 0 10800 3600 604800 3600</code></td>
            <td>ゾーンの基本情報。末尾の <code>3600</code> は「ない」という回答をキャッシュする時間の上限（後述）</td>
          </tr>
          <tr>
            <td><strong>TXT</strong></td>
            <td><code>google-site-verification=…</code></td>
            <td>Google Search Console の所有権確認。「このドメインの管理者である」ことを DNS で証明している</td>
          </tr>
          <tr>
            <td><strong>MX</strong></td>
            <td>なし</td>
            <td>このドメインではメールを受け取っていない</td>
          </tr>
          <tr>
            <td><strong>CAA</strong></td>
            <td>なし</td>
            <td>証明書を発行できる認証局を制限していない（どの認証局でも発行できる）</td>
          </tr>
        </tbody>
      </table>
      <p>
        MX と CAA が「なし」なのは、セキュリティの観点では改善の余地があるポイントです。メールを送らないドメインは、送信元を偽装されないように SPF で「このドメインからは送らない」と宣言しておくのが推奨されています（詳しくは{" "}
        <Link href="/learn/network/spf-dkim-dmarc">SPF・DKIM・DMARC の解説</Link>）。CAA を設定すると、指定した認証局以外による証明書の誤発行を防げます。
      </p>

      <h2>CNAME は「別名」を何段も辿る</h2>
      <p>
        <code>www.secutils.jp</code> を引くと、A レコードではなく CNAME が返ってきました。
      </p>
      <pre><code>{`www.secutils.jp.                       CNAME  0c7b299b81a5fb01.vercel-dns-017.com.  (TTL 3600)
0c7b299b81a5fb01.vercel-dns-017.com.   A      216.198.79.1                          (TTL 300)
0c7b299b81a5fb01.vercel-dns-017.com.   A      64.29.17.1                            (TTL 300)`}</code></pre>
      <p>
        「<code>www.secutils.jp</code> の正体は Vercel 側の名前で、その名前の IP アドレスは 2 つ」という 2 段構えです。ここから実務で効く点が 2 つ読み取れます。
      </p>
      <ul>
        <li>
          <strong>TTL は段ごとに別々</strong>: 自分で設定した CNAME は 3600 秒ですが、その先の A レコードは Vercel が管理していて 300 秒です。Vercel は 5 分単位で IP アドレスを差し替えられ、自分の設定を変える必要がありません。CNAME を使う利点はここにあります
        </li>
        <li>
          <strong>A レコードが複数ある</strong>: 片方に届かないときにもう片方を使えるので、DNS の段階で冗長化できます
        </li>
      </ul>
      <p>
        なお、<code>secutils.jp</code>（www なし）には CNAME ではなく A レコードを直接設定しています。ドメインの頂点（apex）には SOA や NS が必ず存在し、CNAME は他のレコードと同じ名前に共存できない決まりがあるためです。
      </p>

      <h2>TTL: キャッシュの有効期限を実際に観察する</h2>
      <p>
        各 DNS レコードには <strong>TTL（Time To Live）</strong>が秒単位で設定されています。フルリゾルバや OS はこの時間だけ結果をキャッシュし、過ぎたら再問い合わせします。
      </p>
      <p>
        これは実際に確かめられます。Google Public DNS に同じ問い合わせを 15 秒おきに 3 回送ったところ、返ってくる TTL が次のように減っていきました。
      </p>
      <pre><code>{`05:54:22  www.secutils.jp TTL=3600  / vercel-dns-017.com の A TTL=300
05:54:37  www.secutils.jp TTL=3585  / vercel-dns-017.com の A TTL=285
05:54:52  www.secutils.jp TTL=3570  / vercel-dns-017.com の A TTL=270`}</code></pre>
      <p>
        15 秒経つごとに、TTL がちょうど 15 ずつ減っています。返ってくる TTL は「キャッシュの残り時間」で、フルリゾルバは権威サーバーに聞き直さず、手元のキャッシュから答えていることが分かります。残りが 0 になると、次の問い合わせで権威サーバーへ取りに行きます。
      </p>
      <p>
        つまり DNS の設定を変えても、各地のフルリゾルバに古い回答がキャッシュされている間は、古い IP アドレスに向かう利用者が残ります。TTL の長さには次のトレードオフがあります。
      </p>
      <ul>
        <li>
          <strong>TTL を長くする</strong>（例: 86400 秒 = 1 日）: クエリ数が減り応答が速い / 障害時の切り替えが遅い
        </li>
        <li>
          <strong>TTL を短くする</strong>（例: 60 秒〜300 秒）: 切り替えが早い / クエリ数が増える
        </li>
      </ul>
      <p>
        本番運用では、サーバーの引っ越しの前に TTL を短くしておき（古い TTL の時間ぶん前もって）、移行後に長く戻す、という手順が一般的です。
      </p>

      <h3>「ない」という回答もキャッシュされる</h3>
      <p>
        AAAA レコードを引いたとき、回答は空で、代わりに SOA レコードが付いてきました。これは「そんな名前・種類のレコードはない」という<strong>否定応答</strong>で、否定応答もキャッシュされます（ネガティブキャッシュ、RFC 2308）。キャッシュしてよい時間は「SOA レコード自体の TTL」と「SOA の最後の値（MINIMUM）」の小さいほうです。
      </p>
      <pre><code>{`AAAA の問い合わせへの応答（Authority 欄）:
secutils.jp. SOA ns1.xdomain.ne.jp. root.xdomain.ne.jp. 0 10800 3600 604800 3600   (TTL 1800)
                                                                       ^^^^ MINIMUM`}</code></pre>
      <p>
        この場合は min(1800, 3600) = <strong>1800 秒（30 分）</strong>です。実務では「レコードを追加したのに、直前に引いた人にはまだ『ない』と返る」という形で現れます。新しいサブドメインを作る前に名前を引いてしまうと、最大 30 分は「ない」がキャッシュに残る、ということです。
      </p>

      <h2>実体験：独自ドメインの DNS 設定でつまずいた話</h2>
      <p>
        本サイトの独自ドメイン secutils.jp を設定するとき、DNS の設定は実際に自分で触りました。最初は「ドメインを取得して、Vercel に設定すれば終わり」というくらいに考えていたのですが、実際には A レコードや CNAME を設定して、ドメインと実サービスを結びつける必要がありました。上で引いた A レコードと CNAME は、そのとき自分で登録したものです。
      </p>
      <p>
        特に印象に残っているのは、設定を変更した直後にすぐ反映されなかったことです。設定自体は間違っていないはずなのに、自分の環境ではまだ以前の状態が表示されることがあり、「設定を間違えたのかな」と何度か確認しました。ここで、上で説明した<strong>TTL</strong>の存在と、DNS キャッシュが残っていると変更がすぐに全体へ反映されるわけではないことを実感しました。それまでは「DNS 設定を変更したらすぐ切り替わる」という感覚だったので、実際に独自ドメインを運用したことで、DNS は単純な名前と IP アドレスの対応表ではなく、<strong>キャッシュも含めて考える必要がある</strong>のだと理解できました。
      </p>

      <h2>代表的なレコードタイプ</h2>
      <p>
        例の IP アドレスとドメインには、説明用に予約されたもの（<code>192.0.2.0/24</code>・<code>2001:db8::/32</code>・<code>example.com</code>）を使っています。
      </p>
      <table>
        <thead>
          <tr>
            <th>タイプ</th>
            <th>用途</th>
            <th>例</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>A</strong></td>
            <td>ドメイン → IPv4 アドレス</td>
            <td><code>example.com → 192.0.2.10</code></td>
          </tr>
          <tr>
            <td><strong>AAAA</strong></td>
            <td>ドメイン → IPv6 アドレス</td>
            <td><code>example.com → 2001:db8::10</code></td>
          </tr>
          <tr>
            <td><strong>CNAME</strong></td>
            <td>別名（実際の名前を指す）</td>
            <td><code>www.example.com → example.com</code></td>
          </tr>
          <tr>
            <td><strong>MX</strong></td>
            <td>メールサーバーの場所</td>
            <td><code>example.com の MX → mail.example.com (priority 10)</code></td>
          </tr>
          <tr>
            <td><strong>TXT</strong></td>
            <td>任意の文字列（SPF / DKIM / 所有権確認）</td>
            <td><code>v=spf1 include:_spf.google.com ~all</code></td>
          </tr>
          <tr>
            <td><strong>NS</strong></td>
            <td>そのドメインの権威 DNS サーバー</td>
            <td><code>example.com の NS → ns1.example.com</code></td>
          </tr>
          <tr>
            <td><strong>SOA</strong></td>
            <td>ゾーンの基本情報</td>
            <td>プライマリサーバー、管理者、シリアル番号、各種タイマー</td>
          </tr>
          <tr>
            <td><strong>PTR</strong></td>
            <td>逆引き（IP → ドメイン）</td>
            <td><code>192.0.2.10 → example.com</code></td>
          </tr>
          <tr>
            <td><strong>CAA</strong></td>
            <td>証明書発行の許可制御</td>
            <td><code>0 issue &quot;letsencrypt.org&quot;</code></td>
          </tr>
        </tbody>
      </table>

      <h2>セキュリティ視点での DNS</h2>
      <h3>DNS スプーフィング / キャッシュポイズニング</h3>
      <p>
        フルリゾルバのキャッシュに偽の回答を仕込まれると、ユーザーは正しいドメイン名を打っても偽サイトへ誘導されます。上で見たとおりキャッシュは TTL の間残り続けるので、一度毒を入れられると影響が長引きます。これに対抗する仕組みが <strong>DNSSEC</strong>（電子署名で回答の正当性を検証）ですが、ドメイン側が署名し、フルリゾルバ側が検証して初めて有効です。
      </p>
      <p>
        ちなみに secutils.jp への問い合わせでは、Google Public DNS の応答の <code>AD</code>（検証済み）フラグが <code>false</code> でした。このドメインは DNSSEC で署名していない、ということです。DoH の JSON API なら、このフラグを 1 行で確認できます。
      </p>
      <pre><code>{`curl "https://dns.google/resolve?name=secutils.jp&type=A"
→ {"Status":0, …, "AD":false, …, "Answer":[{"name":"secutils.jp.","type":1,"TTL":3600,"data":"216.198.79.1"}]}`}</code></pre>

      <h3>DNS over HTTPS / DNS over TLS</h3>
      <p>
        従来の DNS は暗号化されない UDP で流れるため、経路上の ISP や中間者に問い合わせ内容が見えていました。これを暗号化するのが <strong>DoH（DNS over HTTPS、RFC 8484）</strong>と <strong>DoT（DNS over TLS、RFC 7858）</strong>です。上の実測で使った <code>dns.google</code> や <code>cloudflare-dns.com</code> も DoH のサーバーです。
      </p>

      <h3>権威 DNS の乗っ取り</h3>
      <p>
        レジストラや権威 DNS の管理アカウントが侵害されると、攻撃者は A レコードを好きな IP アドレスに書き換えられます。secutils.jp で言えば、XServer のアカウントが乗っ取られた時点で、サイトそのものに手を出さなくても訪問者を偽サイトへ流せてしまいます。<strong>レジストラのアカウントは特に強固に守る</strong>（多要素認証を必須にする等）べき領域です。
      </p>

      <h2>困ったときに使うコマンド</h2>
      <p>
        DNS のトラブルシュートで頻出するコマンドです。この記事の実測もこれらで行いました。
      </p>
      <ul>
        <li>
          <code>nslookup -type=A example.com</code>: Windows でも標準で使える
        </li>
        <li>
          <code>nslookup -type=NS example.com 対象サーバー</code>: 特定のサーバーに直接聞く（キャッシュを経由せず権威サーバーの回答を見たいとき）
        </li>
        <li>
          <code>Resolve-DnsName example.com -Type A</code>: Windows PowerShell 版
        </li>
        <li>
          <code>dig example.com A</code> / <code>dig +trace example.com</code>: Linux/macOS。<code>+trace</code> は上の手順1〜3を自動でたどる
        </li>
        <li>
          <code>curl &quot;https://dns.google/resolve?name=example.com&amp;type=A&quot;</code>: ツールを入れられない環境でも、TTL や AD フラグまで JSON で見られる
        </li>
      </ul>
      <p>
        「ブラウザでは見えるが API 経由だとつながらない」「自分だけ古いサイトが表示される」のようなトラブルでは、まず名前解決の段階で問題があるかを確認すると切り分けが進みます。権威サーバーに直接聞いた結果と、いつも使っているフルリゾルバの結果が違えば、原因はキャッシュです。
      </p>

      <h2>参考資料</h2>
      <ul>
        <li>RFC 1034 / RFC 1035 — DNS の基本仕様（名前空間・委任・レコード形式）</li>
        <li>RFC 2308 — 否定応答のキャッシュ（ネガティブキャッシュ）</li>
        <li>RFC 8484 — DNS over HTTPS / RFC 7858 — DNS over TLS</li>
        <li>RFC 8659 — CAA レコード</li>
        <li>RFC 5737 / RFC 3849 — 説明用の IPv4 / IPv6 アドレス</li>
      </ul>

      <h2>関連する解説</h2>
      <ul>
        <li>
          <Link href="/learn/network/spf-dkim-dmarc">SPF・DKIM・DMARC の違いと設定方法</Link>
          {" "}— DNSのTXTレコードでなりすましメールを止める仕組み
        </li>
        <li>
          <Link href="/learn/network/proxy-vs-reverse-proxy">プロキシとリバースプロキシの違い</Link>
          {" "}— 名前解決の先で、リクエストを受け取る Vercel の仕組みを実測
        </li>
      </ul>

      <h2>おわりに</h2>
      <p>
        DNS は普段は意識しませんが、「サイトがつながらない」「変更が反映されない」というトラブルの入口になりやすい領域です。この記事で見たように、委任・キャッシュ・TTL は手元のコマンドで実際に観察できます。自分のドメイン（または普段使っているサービスのドメイン）で一度たどってみると、教科書の図が具体的な応答と結びつきます。
      </p>
    </ArticleLayout>
  );
}
