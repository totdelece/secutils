import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "vpn-basics")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>「VPN を使うと安全」って本当？</h2>
      <p>
        広告で「VPN で通信を暗号化！」「VPN で海外動画を見よう！」とよく見かけます。何となく便利そう、というイメージはあっても、<strong>VPN が実際に何をしてくれるのか</strong>は意外と説明しづらいものです。
      </p>
      <p>
        この記事では、VPN の本質的な仕組み（トンネリング + 暗号化）と、代表的なプロトコル、そしてゼロトラスト時代における VPN の位置づけを整理します。
      </p>

      <h2>VPN は「仮想的な専用線」</h2>
      <p>
        VPN（Virtual Private Network）の名前の通り、<strong>インターネット上に仮想的なプライベートネットワークを作る</strong>技術です。
      </p>
      <p>
        本物の専用線（物理的に敷いた光ファイバー）は確実に安全ですが、敷設費用が膨大です。VPN は既存のインターネットを通しつつ、暗号化と認証で「仮想的にプライベート」な通信路を実現します。
      </p>

      <h2>3 つの主な使い方</h2>
      <h3>① リモートアクセス VPN（個人 → 会社など）</h3>
      <p>
        在宅勤務で「会社のイントラネットに繋がる」のがこのタイプ。PC から会社の VPN ゲートウェイへトンネルを張り、社内リソース（社内 Wiki・DB・社内システム）にアクセスできます。
      </p>
      <pre><code>{`自宅PC ──── 暗号化トンネル ───→ 会社VPNゲートウェイ ──→ 社内NW`}</code></pre>

      <h3>② サイト間 VPN（拠点 ↔ 拠点）</h3>
      <p>
        東京本社と大阪支社のネットワークを VPN で接続するパターン。両拠点のルーター同士でトンネルを張り、社員が意識せずとも別拠点のサーバーにアクセスできます。
      </p>
      <pre><code>{`東京LAN ──── 拠点間VPN ────→ 大阪LAN`}</code></pre>

      <h3>③ プライバシー VPN（個人 → 商用 VPN）</h3>
      <p>
        広告でよく見るタイプ。NordVPN・ExpressVPN・Mullvad 等の商用 VPN サーバーを経由して通信します。
      </p>
      <pre><code>{`自宅PC ──暗号化──→ 商用VPNサーバー（米国等） ──→ Internet
                  ↑ ここから先は普通の Internet`}</code></pre>
      <p>
        メリット：
      </p>
      <ul>
        <li>
          公衆 Wi-Fi 上で<strong>盗聴・ARP スプーフィングから守られる</strong>
        </li>
        <li>
          Web サイト側からは VPN サーバーの IP に見える（地域偽装、トラッキング回避）
        </li>
      </ul>
      <p>
        誤解されがちな点：
      </p>
      <ul>
        <li>
          <strong>VPN サーバーから先のインターネットは普通の通信</strong>。HTTPS でない通信は VPN サーバー以降で覗かれる可能性あり
        </li>
        <li>
          <strong>VPN プロバイダ自身を信頼する</strong>必要がある（ログを取らない宣言を信じる）
        </li>
        <li>
          <strong>「絶対匿名」ではない</strong>: アカウント情報・支払い情報・ブラウザ指紋からは身元特定可能
        </li>
      </ul>

      <h2>主な VPN プロトコル</h2>
      <h3>IPsec（IP Security）</h3>
      <ul>
        <li>L3（IP 層）で動作、最も古典的</li>
        <li>企業の拠点間 VPN・大手ベンダー機器でデファクト</li>
        <li>
          設定項目が多く（IKE フェーズ1/2・暗号アルゴリズム・PSK 等）扱いが難しい
        </li>
        <li>2 つのモード: <strong>トンネルモード</strong>（パケット全体を包む）/ <strong>トランスポートモード</strong>（ペイロードのみ暗号化）</li>
      </ul>

      <h3>OpenVPN</h3>
      <ul>
        <li>OSS、TLS ベース、TCP/UDP 両対応</li>
        <li>柔軟だが設定が複雑、パフォーマンスは IPsec より劣る場合あり</li>
        <li>長年の実績、ファイアウォール越えに強い（443/TCP を使えばポート番号では止められにくい。ただし通信の特徴から OpenVPN だと見分ける DPI 製品はある）</li>
      </ul>

      <h3>WireGuard</h3>
      <ul>
        <li>2020年3月に Linux カーネル 5.6 へ統合された新世代（IETF の標準規格ではなく、作者が公開した仕様と実装が基準）</li>
        <li>
          <strong>軽量・高速・コードベースが小さい（数千行）</strong>: コード監査が容易
        </li>
        <li>UDP のみ、設定が極めてシンプル（公開鍵 + IP のリスト）</li>
        <li>
          Tailscale の通信も WireGuard がベース
        </li>
      </ul>

      <h3>その他</h3>
      <ul>
        <li>
          <strong>L2TP/IPsec</strong>: 古い OS に残っている、要 IPsec
        </li>
        <li>
          <strong>SSTP / SoftEther</strong>: 特定環境向け
        </li>
      </ul>

      <h2>VPN の限界とゼロトラスト</h2>
      <p>
        従来の VPN は <strong>「内部 = 信頼、外部 = 不信頼」</strong>という境界モデルでした。VPN を通れば社内扱いとなり、内側の様々なリソースにアクセスできる構造です。
      </p>
      <p>
        しかし現代は：
      </p>
      <ul>
        <li>SaaS 化が進み「社内」と「社外」の境界が曖昧</li>
        <li>VPN アカウントが侵害されると<strong>横移動（lateral movement）</strong>で被害が拡大</li>
        <li>VPN ゲートウェイ自体の脆弱性が大規模事故を引き起こす（Pulse Secure / Fortinet 等の事例）。警察庁の令和7年版警察白書によると、2024年にランサムウェアの被害に遭った企業・団体へのアンケート（100件）で、侵入経路は <strong>VPN 機器が55%</strong>、リモートデスクトップが31%でした</li>
      </ul>
      <p>
        これに対する解が <strong>ゼロトラスト（Zero Trust）</strong>。「ネットワーク的にどこにいるか」ではなく「<strong>毎リクエストで認証 + 認可</strong>」を徹底するモデルです。Google BeyondCorp、Cloudflare Access 等が代表的実装で、VPN を完全に置き換える方向性です。
      </p>

      <h2>個人で VPN を使うときの注意</h2>
      <ol>
        <li>
          <strong>無料 VPN は基本使わない</strong>: 多くは通信を覗き見・販売してビジネスにしている
        </li>
        <li>
          <strong>商用 VPN を使うなら独立監査済みのもの</strong>: Mullvad / IVPN / ProtonVPN など
        </li>
        <li>
          <strong>HTTPS で中身は守られている</strong>: 公衆 Wi-Fi で通信の中身を盗み見られる心配は、HTTPS の普及でかなり減っています。ただし、下の実測のとおり「どのサイトに接続しているか」はまだ見えることが多いので、それも隠したい場合に VPN が意味を持ちます
        </li>
        <li>
          <strong>地域回避目的の利用は規約違反の可能性</strong>: Netflix 等は VPN を検出してブロックする
        </li>
      </ol>

      <h2>実測: HTTPS だけでは何が見えてしまうか</h2>
      <p>
        「HTTPS があれば VPN はいらない」とよく言われます。中身については正しいのですが、<strong>接続先のサイト名</strong>は話が別です。2026年12月12日に確かめました。
      </p>

      <h3>TLS の最初の挨拶で、サイト名は平文で送られる</h3>
      <p>
        HTTPS の接続を始めるとき、ブラウザはまず「どのサイトに接続したいか」をサーバーに伝えます（SNI）。これは暗号化が始まる前なので、同じ Wi-Fi にいる人やネットワークの管理者から見えます。Cloudflare の診断用 URL に curl で接続すると、サーバー側からは次のように見えていました。
      </p>
      <pre><code>{`$ curl -s https://www.cloudflare.com/cdn-cgi/trace
tls=TLSv1.3
sni=plaintext      ← サイト名が平文で届いている`}</code></pre>
      <p>
        TLS 1.3 でも同じです。これを暗号化するのが <strong>ECH（Encrypted Client Hello）</strong>という新しい仕組みで、対応するサイトは DNS の HTTPS レコードに <code>ech=</code> という鍵を公開します。主要なサイトの HTTPS レコードを調べると、次のとおりでした。
      </p>
      <table>
        <thead>
          <tr>
            <th>ドメイン</th>
            <th>HTTPS レコード</th>
            <th>ECH の鍵</th>
          </tr>
        </thead>
        <tbody>
          <tr><td><code>crypto.cloudflare.com</code></td><td>あり</td><td><strong>あり</strong>（ECH の試験用）</td></tr>
          <tr><td><code>www.cloudflare.com</code></td><td>あり</td><td>なし</td></tr>
          <tr><td><code>www.google.com</code></td><td>あり</td><td>なし</td></tr>
          <tr><td><code>github.com</code></td><td>なし</td><td>なし</td></tr>
          <tr><td><code>secutils.jp</code>（本サイト）</td><td>なし</td><td>なし</td></tr>
        </tbody>
      </table>
      <p>
        ECH の鍵を公開していたのは、試験用のサイトだけでした。ブラウザ側が ECH に対応していても、サイトが鍵を公開していなければ使えないので、<strong>今のところ多くのサイトでは、接続先の名前は Wi-Fi の上から見えています</strong>。加えて、名前解決（DNS）を暗号化していない環境では、DNS の問い合わせからも接続先が分かります（<Link href="/learn/network/dns-basics">DNS の仕組み</Link>）。
      </p>
      <p>
        VPN を使うと、SNI も DNS もまとめてトンネルの中に入るので、Wi-Fi の上で見えるのは「VPN サーバーと通信している」ことだけになります。ただし、見えなくなるのは<strong>Wi-Fi や回線事業者から</strong>であって、トンネルの出口にいる <strong>VPN 事業者からは同じものが見えます</strong>。VPN を使うことは、「誰にサイト名を見られるか」を回線側から VPN 事業者へ付け替えることでもあります。
      </p>

      <h3>VPN で包むと、1回に送れるデータが小さくなる</h3>
      <p>
        VPN はパケットを別のパケットで包むので、包む分だけヘッダーが増えます。WireGuard の場合、外側に IP ヘッダー（IPv4 なら20バイト、IPv6 なら40バイト）、UDP ヘッダー8バイト、WireGuard 自体のヘッダーと認証タグで32バイトが付きます。
      </p>
      <pre><code>{`WireGuard の既定の MTU = 1500 − (40 + 8 + 32) = 1420
                         ↑ 外側が IPv6 の場合の最大のオーバーヘッド 80 バイトを見込んだ値

PPPoE の回線（経路 MTU 1492）で使う場合:
  外側が IPv4: 1420 + 60 = 1480 ≤ 1492 → 収まる
  外側が IPv6: 1420 + 80 = 1500 > 1492 → 収まらない（MTU を 1412 以下にする必要あり）`}</code></pre>
      <p>
        経路 MTU の 1492 は、<Link href="/learn/network/icmp-ping-traceroute">ICMP・ping・traceroute の記事</Link>で、自宅の PPPoE 回線で実際に測った値です。外側が IPv6 で MTU が合っていないと、小さな通信は通るのに大きなファイルや一部のサイトだけが止まる、という分かりにくい症状になります。「VPN をつなぐと一部のサイトだけ開かない」ときは、まず MTU を疑います。
      </p>

      <h2>おわりに</h2>
      <p>
        VPN は<strong>「インターネットの上にプライベートトンネルを張る技術」</strong>であり、目的によって最適なプロトコル・運用方法が変わります。<strong>「VPN を入れたから安全」</strong>ではなく、<strong>「具体的に何を脅威モデルから守りたいのか」</strong>を意識すると、本当に必要な対策が見えてきます。
      </p>
      <p>
        よく比較されるプロキシとの違いはレイヤーです。VPN はネットワーク層で通信を丸ごと包むのに対し、プロキシはアプリケーション層で特定のプロトコルを中継します。どちらを選ぶべきかは{" "}
        <Link href="/learn/network/proxy-vs-reverse-proxy">プロキシとリバースプロキシの違い</Link>{" "}
        の目的別の早見表で整理しています。
      </p>
    </ArticleLayout>
  );
}
