import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "icmp-ping-traceroute")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>「サーバー繋がらない」を切り分ける3点セット</h2>
      <p>
        サービスがダウンしたとき、まず最初に確認するのが <strong>ping</strong>、続いて <strong>traceroute</strong>、そして両者の土台となる <strong>ICMP</strong> プロトコル。これらは <a href="/learn/network/osi-tcpip-model">L3</a> での「ネットワーク疎通の状態」を確認する基本ツールです。
      </p>
      <p>
        この記事では、ICMP の正体と、ping / traceroute の仕組み、結果の読み方を初学者向けに整理します。
      </p>

      <h2>ICMP は「ネットワークの便り」</h2>
      <p>
        ICMP（Internet Control Message Protocol）は、IP の補助として動く<strong>制御・診断用のプロトコル</strong>です。データを運ぶ目的ではなく、「宛先に届かなかったよ」「TTL が切れたよ」のようなネットワーク状態の通知に使われます。
      </p>
      <p>
        ICMP は IP の上で動きますが、TCP や UDP のような<strong>ポート番号は持ちません</strong>（IP プロトコル番号 1）。代わりに「Type」と「Code」というフィールドでメッセージの種類を識別します。
      </p>
      <p>代表的な ICMPv4 のタイプ：</p>
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>名称</th>
            <th>用途</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>0</td>
            <td>Echo Reply</td>
            <td>ping の返事</td>
          </tr>
          <tr>
            <td>3</td>
            <td>Destination Unreachable</td>
            <td>宛先不到達（ホストなし、ポート閉、FW拒否等）</td>
          </tr>
          <tr>
            <td>8</td>
            <td>Echo Request</td>
            <td>ping の問い合わせ</td>
          </tr>
          <tr>
            <td>11</td>
            <td>Time Exceeded</td>
            <td>TTL 切れ（traceroute が利用）</td>
          </tr>
          <tr>
            <td>12</td>
            <td>Parameter Problem</td>
            <td>IP ヘッダー不正</td>
          </tr>
        </tbody>
      </table>

      <h2>ping: 一番シンプルな疎通確認</h2>
      <p>
        ping は <code>Echo Request</code>（Type 8）を送って、相手が <code>Echo Reply</code>（Type 0）を返すかを見るだけのツールです。返事が来れば「ネットワーク的には届いている」、返事がなければ「どこかで止まっている」と分かります。
      </p>
      <p>
        以下は、このサイト secutils.jp に Windows の <code>ping</code> を実際に打った結果です（2026年12月12日、自宅の固定回線から）。
      </p>
      <pre><code>{`> ping -n 4 secutils.jp

Pinging secutils.jp [216.198.79.1] with 32 bytes of data:
Reply from 216.198.79.1: bytes=32 time=6ms TTL=244
Reply from 216.198.79.1: bytes=32 time=5ms TTL=244
Reply from 216.198.79.1: bytes=32 time=4ms TTL=244
Reply from 216.198.79.1: bytes=32 time=3ms TTL=244

Ping statistics for 216.198.79.1:
    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),
Approximate round trip times in milli-seconds:
    Minimum = 3ms, Maximum = 6ms, Average = 4ms`}</code></pre>
      <p>結果から読み取れること：</p>
      <ul>
        <li>
          <strong>time</strong>（往復時間, RTT）: 3〜6ms。サイトのホスティング先（Vercel）が国内の拠点から応答しているので、とても近い。200ms を超えるなら海外経由か、無線の品質が悪いことを疑う
        </li>
        <li>
          <strong>TTL</strong>: 返事が届いたときに残っていた TTL。送信元は TTL を 64・128・255 のどれかから始めることが多く、ルーターを1台通るごとに1ずつ減る。244 なら初期値 255 から11減っているので、<strong>戻りの経路</strong>にルーターが約11台あったと推測できる
        </li>
        <li>
          <strong>packet loss</strong>: 0% が理想。数% でも長期通信では深刻な品質劣化
        </li>
        <li>
          <strong>stddev</strong>（ジッタ）: ばらつきが大きいと音声通話・ゲームで支障
        </li>
      </ul>

      <h2>ping が返ってこない = 落ちている、とは限らない</h2>
      <p>
        ping が返らないとき、即「サーバー死亡」と判断するのは早計です。次の可能性があります：
      </p>
      <ul>
        <li>
          <strong>ICMP がファイアウォールで遮断</strong>されている: AWS のセキュリティグループはデフォルトで ICMP を許可しない。クラウド上のサーバーは ping 不通でも HTTP は元気、というケース多数
        </li>
        <li>
          <strong>サーバー OS で ICMP 応答を無効化</strong>している（セキュリティポリシー）
        </li>
        <li>
          <strong>経路上のルーターが ICMP を捨てている</strong>
        </li>
      </ul>
      <p>
        本番のサーバー監視では、ping だけでなく <code>curl https://example.com/healthz</code> のような<strong>実際のサービス層</strong>での疎通を見るべきです。
      </p>

      <h2>traceroute: 経路を可視化する</h2>
      <p>
        traceroute は<strong>パケットがどんな経路でサーバーに届いているか</strong>を表示するツールです。「自宅 → ISP → 海底ケーブル → 米国 → サーバー」のような経路が hop ごとに見えます。
      </p>
      <p>
        Google Public DNS（<code>8.8.8.8</code>）まで Windows の <code>tracert</code> で実際にたどった結果です。自宅と契約している ISP の機器の IP アドレスは、運営者の環境が特定されないよう伏せています。
      </p>
      <pre><code>{`> tracert -d 8.8.8.8

Tracing route to 8.8.8.8 over a maximum of 20 hops

  1     3 ms     1 ms     1 ms  （自宅側の機器）
  2     *        *        *     Request timed out.
  3     3 ms     2 ms     5 ms  （ISP 内のルーター）
  4     8 ms     3 ms     4 ms  （ISP 内のルーター）
  5     4 ms     9 ms     4 ms  （ISP 内のルーター）
  6     4 ms     4 ms     4 ms  142.250.172.36
  7     5 ms     4 ms     8 ms  192.178.110.61
  8     5 ms     5 ms     4 ms  108.170.235.7
  9     3 ms     3 ms     3 ms  8.8.8.8

Trace complete.`}</code></pre>
      <p>
        6番目からは Google のネットワーク（<code>142.250.0.0/15</code> などは Google のアドレス）に入っていて、ISP から Google へ直接つながっていることが分かります。宛先まで 9 hop、どこも数ms なので、国内で完結した近い経路です。
      </p>
      <p>
        この結果には、教科書的な読み方のポイントが2つ含まれています。
      </p>
      <ul>
        <li>
          <strong>2番目の <code>* * *</code></strong>: このルーターは TTL 切れの通知（ICMP Type 11）を返さない設定になっています。それでも3番目以降の応答が返ってきているので、パケット自体はここを通過しています。「<code>* * *</code> ＝ そこで止まっている」ではありません
        </li>
        <li>
          <strong>ping の TTL との食い違い</strong>: 同じ時刻に <code>8.8.8.8</code> へ ping を打つと TTL=117 でした。初期値 128 から 11 減っているので戻りの経路は約11台ですが、tracert で見た行きの経路では宛先まで 9 hop です。traceroute が見せるのは<strong>行きの経路</strong>、ping の TTL から分かるのは<strong>戻りの経路</strong>で、インターネットでは行きと帰りの経路が違うのは珍しくありません
        </li>
      </ul>

      <h3>仕組み: TTL を意図的に小さくする</h3>
      <p>
        traceroute の賢いところは、<strong>TTL（Time To Live）の仕組みを利用する</strong>点です。
      </p>
      <ol>
        <li>TTL=1 のパケットを送る → 最初のルーターで TTL=0 になり、Type 11（Time Exceeded）を返してくる
        </li>
        <li>TTL=2 → 2番目のルーターから返事
        </li>
        <li>TTL=3 → 3番目のルーター
        </li>
        <li>...宛先に届くまで繰り返す</li>
      </ol>
      <p>
        各 hop の応答元 IP を記録することで、経路全体が見えるという仕組みです。
      </p>

      <h3>結果の読み方</h3>
      <ul>
        <li>
          <strong>* * *</strong>: そのルーターが ICMP を返さない設定。経路自体は通っている可能性が高い
        </li>
        <li>
          <strong>急に時間が跳ねる hop</strong>: その間に長距離ホップ（海底ケーブル等）がある
        </li>
        <li>
          <strong>途中で止まる</strong>: ルーティング切れ・FW 遮断・経路 BGP 障害の可能性
        </li>
      </ul>

      <h3>OS 別の細かい違い</h3>
      <ul>
        <li>
          <strong>Linux / macOS の <code>traceroute</code></strong>: デフォルトで UDP を使い、宛先からの ICMP Port Unreachable で終端を検知
        </li>
        <li>
          <strong>Windows の <code>tracert</code></strong>: ICMP Echo Request を使う
        </li>
        <li>
          <strong>mtr</strong>: traceroute + ping を継続実行する強化版。ロス率が見やすい
        </li>
      </ul>

      <h2>実体験：トラブルシューティングで ping と traceroute を使うようになった話</h2>
      <p>
        ping は、ネットワークの疎通確認をするときに実際によく使っています。例えば、インターネットにつながらないときに、いきなり「Web サイトが落ちている」と考えるのではなく、まず自分の端末からルーターまで通信できているのか、その先まで通信できているのかを確認するために ping を使うことがあります。traceroute についても、通信先までの経路を確認できるので、「どこまでは通信できているのか」を切り分けるときに便利だと感じました。
      </p>
      <p>
        以前は ping を単純に「相手が生きているか確認するコマンド」と考えていましたが、実際にトラブルシューティングで使うようになると、<strong>ネットワークのどの部分に問題があるのかを切り分けるためのツール</strong>という認識に変わりました。
      </p>

      <h2>「Smurf 攻撃」と ICMP 制限</h2>
      <p>
        昔の DDoS 手法で、送信元を被害者に偽装した ICMP Echo Request をブロードキャストアドレスに送り、大量の Echo Reply を被害者に殺到させる「Smurf 攻撃」というものがありました。これに対抗するため、現代のルーターは <strong>ICMP Echo へのブロードキャスト応答を無効化</strong>しています。
      </p>
      <p>
        サーバー側で ICMP を制限する場合も、<strong>「全部捨てる」ではなく Type 3（Destination Unreachable）と Type 11（Time Exceeded）は通す</strong>のが推奨です。これらを完全遮断すると Path MTU Discovery が動かなくなり、特定のパケットサイズで通信が詰まる「PMTU ブラックホール」現象を起こします。
      </p>

      <h3>実験: ping で経路の MTU を測る</h3>
      <p>
        Path MTU Discovery が頼りにしている ICMP の通知は、ping で実際に見ることができます。Windows の <code>ping</code> は <code>-l</code> でデータの大きさを、<code>-f</code> で「途中で分割するな（DF フラグ）」を指定できます。大きさを変えながら <code>8.8.8.8</code> に送った結果です。
      </p>
      <pre><code>{`> ping -n 2 -l 1472 -f 8.8.8.8
Reply from （ISP 側の機器）: Packet needs to be fragmented but DF set.
Packet needs to be fragmented but DF set.

> ping -n 1 -l 1465 -f 8.8.8.8
Packet needs to be fragmented but DF set.

> ping -n 1 -l 1464 -f 8.8.8.8
Reply from 8.8.8.8: bytes=1464 time=7ms TTL=117`}</code></pre>
      <ul>
        <li>
          <strong>1472 バイト</strong>: 一般的なイーサネットの MTU 1500 に収まる最大値（1500 − IP ヘッダー20 − ICMP ヘッダー8）ですが、通りませんでした。返事をくれたのは宛先ではなく<strong>途中の機器</strong>で、内容は「分割が必要なのに DF が立っている」。これが ICMP Type 3（Destination Unreachable）の Code 4 で、Path MTU Discovery はまさにこの通知を受け取って送信サイズを下げます
        </li>
        <li>
          <strong>1465 バイト</strong>: 今度は途中の機器からではなく、自分の PC がその場で「大きすぎる」と答えています。直前に受け取った通知を OS が覚えていて、送る前に止めたためです
        </li>
        <li>
          <strong>1464 バイト</strong>: 通りました。ここに IP と ICMP のヘッダー 28 バイトを足した <strong>1492 バイト</strong>が、この回線の経路で通せる最大サイズ（Path MTU）です
        </li>
      </ul>
      <p>
        1492 は、フレッツ光などで使われる <strong>PPPoE 接続の典型的な MTU</strong> です（PPPoE のヘッダー 8 バイトぶん、1500 から小さくなる）。もし途中のファイアウォールが ICMP Type 3 をすべて捨てていたら、1472 バイトのときに通知が届かず、ping は理由も分からないまま「タイムアウト」になります。実際の通信では、大きなパケットだけが黙って消え、「小さなページは開けるのに、大きなファイルや一部のサイトだけ止まる」という分かりにくい障害になります。これが PMTU ブラックホールです。
      </p>

      <h2>覚えておきたいコマンド早見表</h2>
      <table>
        <thead>
          <tr>
            <th>用途</th>
            <th>Linux / macOS</th>
            <th>Windows</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>疎通確認</td>
            <td><code>ping example.com</code></td>
            <td><code>ping example.com</code></td>
          </tr>
          <tr>
            <td>経路調査</td>
            <td><code>traceroute example.com</code></td>
            <td><code>tracert example.com</code></td>
          </tr>
          <tr>
            <td>継続的経路監視</td>
            <td><code>mtr example.com</code></td>
            <td><code>pathping example.com</code></td>
          </tr>
          <tr>
            <td>ポート疎通</td>
            <td><code>nc -zv example.com 443</code></td>
            <td><code>Test-NetConnection example.com -Port 443</code></td>
          </tr>
        </tbody>
      </table>

      <h2>おわりに</h2>
      <p>
        「ping が通らない」は便利な切り分け情報ですが、ICMP は途中で遮断されることが多いプロトコルなので、<strong>ping だけで判断しない</strong>のが現代的な作法です。実サービスのエンドポイントへの HTTP 確認や、明示的なポートチェック（<code>nc</code> / <code>curl</code> / <code>Test-NetConnection</code>）を組み合わせて、レイヤごとに切り分けていくのが正しいアプローチです。
      </p>
    </ArticleLayout>
  );
}
