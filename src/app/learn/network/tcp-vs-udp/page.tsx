import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "tcp-vs-udp")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>L4 の主役は2つだけ</h2>
      <p>
        ネットワーク通信の話で「TCP」「UDP」という言葉が出てきます。両方とも<strong>トランスポート層（OSI参照モデルの第4層、L4）</strong>のプロトコルで、IP アドレスで届けられたパケットを「アプリケーションのどの口（ポート）に渡すか」を決める役割を担います。
      </p>
      <p>
        この記事では、TCP と UDP がそれぞれ何をしてくれるのか、なぜ両方存在するのかを初学者向けに解説します。
      </p>

      <h2>TCP は「届くまで頑張る」プロトコル</h2>
      <p>
        TCP（Transmission Control Protocol）は、<strong>「データが確実に、順番通りに届く」ことを保証する</strong>のが特徴です。これを実現するために多くの仕組みを持っています：
      </p>
      <ul>
        <li>
          <strong>3-way handshake</strong>: 通信開始時に <code>SYN → SYN/ACK → ACK</code> という 3 ステップで接続を確立する
        </li>
        <li>
          <strong>シーケンス番号</strong>: 各パケットに番号を付け、受信側が並び替える
        </li>
        <li>
          <strong>ACK（確認応答）</strong>: 受信側が「ここまで届いた」と返事する
        </li>
        <li>
          <strong>再送</strong>: ACK が来なければ送信側が再送する
        </li>
        <li>
          <strong>輻輳制御 / フロー制御</strong>: ネットワーク混雑時は送信速度を落とす
        </li>
      </ul>
      <p>
        これらの仕組みのおかげで、HTTP / SSH / メール（SMTP/IMAP）/ ファイル転送（FTP）など「<strong>データの欠損が許されない通信</strong>」で広く使われています。
      </p>

      <h2>UDP は「投げっぱなし」プロトコル</h2>
      <p>
        UDP（User Datagram Protocol）は、TCP のような信頼性機能を<strong>持っていません</strong>。
      </p>
      <ul>
        <li>コネクションを張らない（いきなり送る）</li>
        <li>順序保証なし</li>
        <li>到達確認なし</li>
        <li>再送なし</li>
        <li>輻輳制御なし</li>
      </ul>
      <p>
        「機能が少ない＝劣っている」のではなく、<strong>「機能が少ないからこそ速く軽い」</strong>のが UDP の魅力です。ヘッダーは TCP の半分以下、コネクション確立も不要なので、即座にデータを送り始められます。
      </p>

      <h2>機能比較</h2>
      <table>
        <thead>
          <tr>
            <th>項目</th>
            <th>TCP</th>
            <th>UDP</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>コネクション</td>
            <td>あり（3-way handshake）</td>
            <td>なし</td>
          </tr>
          <tr>
            <td>到達保証</td>
            <td>あり</td>
            <td>なし</td>
          </tr>
          <tr>
            <td>順序保証</td>
            <td>あり</td>
            <td>なし</td>
          </tr>
          <tr>
            <td>輻輳制御</td>
            <td>あり</td>
            <td>なし</td>
          </tr>
          <tr>
            <td>ヘッダーサイズ</td>
            <td>20 バイト〜</td>
            <td>8 バイト</td>
          </tr>
          <tr>
            <td>速度</td>
            <td>普通</td>
            <td>速い</td>
          </tr>
          <tr>
            <td>用途</td>
            <td>正確性重視</td>
            <td>リアルタイム性重視</td>
          </tr>
        </tbody>
      </table>

      <h2>実験: 同じ問い合わせを UDP と TCP で送り比べる</h2>
      <p>
        「UDP は速い」と言われても、どのくらい違うのかは測ってみないと分かりません。そこで、<strong>まったく同じ DNS の問い合わせ</strong>（このサイト secutils.jp の A レコード）を、Google Public DNS（<code>8.8.8.8</code>）へ UDP と TCP の両方で送り、答えが返ってくるまでの時間を測りました。Node.js の標準モジュール（<code>dgram</code> と <code>net</code>）で書いた30行ほどのスクリプトで、UDP と TCP を交互に30回ずつ送っています（2026年12月12日、自宅の固定回線から）。
      </p>
      <table>
        <thead>
          <tr>
            <th>測定項目（30回の中央値）</th>
            <th>1回目</th>
            <th>2回目</th>
            <th>3回目</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>UDP: 送信 → 答えが届くまで</td>
            <td>6.7 ms</td>
            <td>6.1 ms</td>
            <td>6.2 ms</td>
          </tr>
          <tr>
            <td>TCP: 接続（3-way handshake）が終わるまで</td>
            <td>6.0 ms</td>
            <td>6.0 ms</td>
            <td>5.7 ms</td>
          </tr>
          <tr>
            <td>TCP: 接続 → 送信 → 答えが届くまで</td>
            <td>12.0 ms</td>
            <td>11.7 ms</td>
            <td>11.8 ms</td>
          </tr>
        </tbody>
      </table>
      <p>
        結果はとても素直でした。
      </p>
      <ul>
        <li>
          <strong>UDP は1往復で終わる</strong>: 問い合わせを投げて、答えが返ってくるだけなので約6ms
        </li>
        <li>
          <strong>TCP は接続だけで1往復かかる</strong>: SYN を送って SYN/ACK が返ってくるまでで、UDP の問い合わせ全体とほぼ同じ約6ms
        </li>
        <li>
          <strong>TCP は合計で2往復、ちょうど約2倍</strong>: 接続の1往復と、問い合わせの1往復で約12ms
        </li>
      </ul>
      <p>
        つまり、1回の質問と答えで終わる通信では、<strong>TCP の「接続を張る」コストが、そのまま通信全体の時間を2倍にする</strong>ということです。DNS のように1日に何千回も発生する小さな問い合わせで UDP が使われる理由が、数字で確認できます。逆に、大きなファイルのように接続を1回張ってから大量のデータを送る通信なら、最初の1往復の差は全体から見ればわずかです。
      </p>
      <p>
        送ったデータの大きさも比べました。問い合わせの本体は UDP で 29 バイト、TCP では 31 バイトでした。TCP では区切りのない「バイトの流れ」としてデータが届くため、DNS over TCP では先頭に「この後ろに何バイト続くか」を示す 2 バイトの長さを付ける決まりになっています（RFC 1035）。UDP は1回の送信がそのまま1つの塊（データグラム）として届くので、この長さは要りません。
      </p>
      <blockquote>
        <p>
          DNS は「UDP の代表例」として紹介されますが、TCP も使います。応答が大きすぎて UDP に収まらないとき（応答に TC フラグが立ったとき）や、ゾーン転送のときは TCP に切り替わり、DNS サーバーは TCP にも対応する必要があります（RFC 7766）。上の実験で TCP でも問題なく答えが返ってきたのはこのためです。
        </p>
      </blockquote>

      <h3>HTTPS の接続でも同じ「往復」が見える</h3>
      <p>
        <code>curl</code> には、接続の各段階が何秒目に終わったかを表示する機能があります。secutils.jp に接続したときの結果（3回目の測定）は次のとおりでした。
      </p>
      <pre><code>{`$ curl -s -o /dev/null -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer}\\n" https://secutils.jp/
dns=0.014684 tcp=0.020767 tls=0.048196 ttfb=0.059247`}</code></pre>
      <p>
        名前解決（UDP の DNS）が 14.7ms 目に終わり、そこから TCP の接続に約6ms、続く TLS の暗号化の準備に約27ms かかって、ようやく HTML の最初の1バイトが 59.2ms 目に届いています。ページの中身を送る前に、TCP と TLS の「準備の往復」が積み重なっているのが分かります。これを減らすために作られたのが、次に紹介する QUIC です。
      </p>

      <h2>用途別: どちらを選ぶか</h2>
      <h3>TCP が向いているもの</h3>
      <ul>
        <li>
          <strong>HTTP / HTTPS</strong>（Web 閲覧）: ページ HTML が一部欠けたら困る
        </li>
        <li>
          <strong>SSH</strong>: コマンドが化けたらまずい
        </li>
        <li>
          <strong>メール（SMTP / IMAP）</strong>: 文字が抜けると意味が変わる
        </li>
        <li>
          <strong>ファイル転送</strong>: 1 バイトでも欠けるとファイルが壊れる
        </li>
        <li>
          <strong>データベース接続</strong>
        </li>
      </ul>

      <h3>UDP が向いているもの</h3>
      <ul>
        <li>
          <strong>DNS</strong>: 1 リクエスト 1 レスポンスで完結、軽量重視
        </li>
        <li>
          <strong>動画・音声ストリーミング</strong>: 一部のフレームが欠けても次に進む方が良い（再送を待つと遅延が酷くなる）
        </li>
        <li>
          <strong>VoIP（音声通話）</strong>: 同上
        </li>
        <li>
          <strong>オンラインゲーム</strong>: リアルタイム性が最優先
        </li>
        <li>
          <strong>NTP</strong>（時刻同期）: 軽量
        </li>
        <li>
          <strong>SNMP</strong>（ネットワーク監視）
        </li>
      </ul>

      <h2>実体験：動画通話やゲームで感じたTCPとUDPの違い</h2>
      <p>
        動画通話やオンラインゲームを実際に使っていて、「速度というより遅延が重要なんだな」と感じる場面があります。オンラインゲームでは、一瞬の通信が多少欠けることよりも、操作してから画面に反映されるまでの遅延が大きくなる方が困るので、上記の<strong>UDPが向いている</strong>という説明がかなりイメージしやすかったです。
      </p>
      <p>
        一方で、ファイルのダウンロードなどは、多少時間がかかってもデータが欠けたり順番が入れ替わったりすると困るので、TCPのように確実に届ける仕組みが向いていると理解しています。以前は「TCPは信頼性が高くて、UDPは信頼性が低い」という暗記に近い理解でしたが、実際の用途を考えるようになってからは、<strong>「何を優先する通信なのか」という視点</strong>でTCPとUDPを考えられるようになりました。
      </p>

      <h2>「TCP と UDP のいいとこ取り」を狙うプロトコル</h2>
      <p>
        近年は <strong>QUIC</strong> という新しいプロトコルが台頭しています。QUIC は UDP の上で動く独自プロトコルで、UDP の軽さを活かしつつ、TCP のような信頼性・暗号化（TLS 1.3 込み）・多重化を実現しています。HTTP/3 はこの QUIC の上で動いています。QUIC は TCP の接続と TLS の準備を1つにまとめるので、上で測った「TCP で1往復、TLS でさらに往復」という積み重ねが減ります。
      </p>
      <p>
        サイトが HTTP/3 に対応しているかは、応答ヘッダーの <code>Alt-Svc</code> で分かります。実際に確認した結果は次のとおりです（2026年12月12日）。
      </p>
      <pre><code>{`$ curl -sI https://www.google.com/     | grep -i alt-svc
Alt-Svc: h3=":443"; ma=2592000,h3-29=":443"; ma=2592000

$ curl -sI https://www.cloudflare.com/ | grep -i alt-svc
alt-svc: h3=":443"; ma=86400

$ curl -sI https://secutils.jp/        | grep -i alt-svc
（出力なし）`}</code></pre>
      <p>
        Google と Cloudflare は「443番ポートで HTTP/3（h3）も使えます」と案内していますが、このサイト（Vercel で配信）の応答には <code>Alt-Svc</code> がなく、HTTP/3 は案内されていませんでした。ブラウザは多くの場合、最初は TCP で接続し、<code>Alt-Svc</code> を見つけてから QUIC（UDP）を試すので、このサイトへのアクセスは TCP のまま、ということになります。
      </p>
      <p>
        つまり「UDP は雑な代替」ではなく、<strong>新しい高機能プロトコルの土台</strong>としても活用されているわけです。
      </p>

      <h2>セキュリティ視点での違い</h2>
      <p>
        セキュリティを考える上での違いも知っておくと役立ちます：
      </p>
      <ul>
        <li>
          <strong>送信元偽装</strong>: UDP はコネクションを張らないため、送信元 IP の偽装が容易です。これが <strong>DDoS の amplification attack（DNS / NTP / Memcached 反射攻撃）</strong>に使われる理由です
        </li>
        <li>
          <strong>ステートフル FW</strong>: TCP は接続状態を追えるためファイアウォール制御がしやすい。UDP は擬似的に「直近通信」をフロー単位で追う
        </li>
        <li>
          <strong>ポートスキャン</strong>: TCP は SYN/RST で開閉が判別しやすいが、UDP は応答がないことが「閉じている」とは限らないため、スキャンが遅く確実性も低い
        </li>
      </ul>

      <h2>おわりに</h2>
      <p>
        TCP と UDP は<strong>競合ではなく補完関係</strong>です。「データを失いたくない」なら TCP、「とにかく速く軽く」なら UDP、と覚えておけば、新しいプロトコルに出会ったときに「ああこれは TCP/UDP どちらの上で動くな」と把握しやすくなります。
      </p>
      <p>
        ネットワーク機器のログやファイアウォールルールを見るとき、ポート番号と一緒に必ず「TCP/UDP」が書かれているのは、両者が完全に別物として扱われているからです。
      </p>
    </ArticleLayout>
  );
}
