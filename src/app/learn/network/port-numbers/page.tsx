import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "port-numbers")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>「:443」って何？</h2>
      <p>
        URL の中に <code>https://example.com:443</code> や <code>ssh user@host -p 22</code> のように出てくる<strong>ポート番号</strong>。これが何のために必要で、なぜ「80 = HTTP」「443 = HTTPS」のように決まっているのかを整理します。
      </p>
      <p>
        <strong>番号から用途を引きたいだけの場合</strong>は、検索・絞り込みができる{" "}
        <Link href="/tools/port-reference">ポート番号リファレンス</Link>{" "}
        をそのまま使ってください。ブラウザ内で動作し、オフラインでも引けます。この記事は「なぜそう決まっているのか」を理解したい場合向けです。
      </p>

      <h2>ポート番号は「アプリの受付窓口」</h2>
      <p>
        IP アドレスは「サーバーマシン本体の住所」を指しますが、1 台のサーバーには複数のサービス（Web、SSH、メール、DB...）が同時に動いていることが普通です。届いたパケットを<strong>どのサービスに渡すか</strong>を決めるための番号がポート番号です。
      </p>
      <pre><code>{`example.com (IP: 192.0.2.10 ※説明用のアドレス)
├─ :22   → SSH デーモン
├─ :80   → HTTP サーバー
├─ :443  → HTTPS サーバー
├─ :3306 → MySQL
└─ :5432 → PostgreSQL`}</code></pre>
      <p>
        ポート番号は <strong>0〜65535（16bit）</strong>の範囲で、TCP と UDP がそれぞれ独立して持っています。「TCP の 80 番」と「UDP の 80 番」は別物です。
      </p>

      <h2>IANA による 3 区分</h2>
      <p>
        IANA（Internet Assigned Numbers Authority）はポート番号を以下の 3 区分に分けて管理しています：
      </p>
      <table>
        <thead>
          <tr>
            <th>区分</th>
            <th>範囲</th>
            <th>用途</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Well-known Ports</td>
            <td>0 - 1023</td>
            <td>定番プロトコル用に予約。Linux/Unix では root 権限が必要</td>
          </tr>
          <tr>
            <td>Registered Ports</td>
            <td>1024 - 49151</td>
            <td>各アプリベンダーが申請して割り当てを受ける</td>
          </tr>
          <tr>
            <td>Dynamic / Private / Ephemeral</td>
            <td>49152 - 65535</td>
            <td>クライアント側が一時的に使う（OS が自動割当）</td>
          </tr>
        </tbody>
      </table>

      <h2>覚えておきたい well-known ポート</h2>
      <table>
        <thead>
          <tr>
            <th>ポート</th>
            <th>プロトコル</th>
            <th>用途</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>20 / 21</td>
            <td>FTP</td>
            <td>ファイル転送（古典）</td>
          </tr>
          <tr>
            <td>22</td>
            <td>SSH / SFTP</td>
            <td>セキュアな遠隔ログイン</td>
          </tr>
          <tr>
            <td>25</td>
            <td>SMTP</td>
            <td>メール送信</td>
          </tr>
          <tr>
            <td>53</td>
            <td>DNS</td>
            <td>名前解決（UDP/TCP両方）</td>
          </tr>
          <tr>
            <td>67 / 68</td>
            <td>DHCP</td>
            <td>IP 自動割当</td>
          </tr>
          <tr>
            <td>80</td>
            <td>HTTP</td>
            <td>Web 通信（平文）</td>
          </tr>
          <tr>
            <td>110</td>
            <td>POP3</td>
            <td>メール受信（古典）</td>
          </tr>
          <tr>
            <td>123</td>
            <td>NTP</td>
            <td>時刻同期（UDP）</td>
          </tr>
          <tr>
            <td>143</td>
            <td>IMAP</td>
            <td>メール受信</td>
          </tr>
          <tr>
            <td>443</td>
            <td>HTTPS</td>
            <td>Web 通信（暗号化）</td>
          </tr>
          <tr>
            <td>465 / 587</td>
            <td>SMTPS</td>
            <td>暗号化メール送信</td>
          </tr>
          <tr>
            <td>993 / 995</td>
            <td>IMAPS / POP3S</td>
            <td>暗号化メール受信</td>
          </tr>
        </tbody>
      </table>
      <p>
        実務でよく使う registered ポートも覚えておくと便利：
      </p>
      <ul>
        <li><strong>3000</strong>: Node.js / Next.js dev server</li>
        <li><strong>3306</strong>: MySQL</li>
        <li><strong>3389</strong>: RDP（Windows のリモートデスクトップ）。インターネットに直接公開すると総当たりやランサムウェアの侵入口になりやすいので、VPN の内側に置く</li>
        <li><strong>5432</strong>: PostgreSQL</li>
        <li><strong>6379</strong>: Redis</li>
        <li><strong>8080 / 8443</strong>: 代替 HTTP / HTTPS（管理画面・テスト用）</li>
        <li><strong>9200</strong>: Elasticsearch</li>
        <li><strong>27017</strong>: MongoDB</li>
      </ul>

      <h2>実体験：Port Number Reference を作って理解が具体的になった話</h2>
      <p>
        <Link href="/tools/port-reference">Port Number Reference</Link>{" "}
        を作る前は、80番が HTTP、443番が HTTPS、22番が SSH というように、主要なポート番号を個別に暗記しているような状態でした。実際にツールを作ってみると、ポート番号は単なる「サービスごとの番号」ではなく、<strong>IP アドレスと組み合わせて「どの通信先・サービスに接続するのか」を識別するためのもの</strong>だと、より具体的に理解できました。特に、同じサーバーでも80番と443番では別のサービスとして通信できるということを改めて考えると、ポート番号の役割が分かりやすかったです。
      </p>
      <p>
        また、セキュリティの観点では後述の「使わないポートを閉じる」という考え方にもつながるので、単なるネットワークの知識ではなく、セキュリティ設定にも直接関係するものだと感じるようになりました。
      </p>

      <h2>クライアント側のポート: ephemeral port</h2>
      <p>
        ブラウザでサイトにアクセスするとき、「サーバー側のポート」は 443 ですが、「クライアント側（あなたの PC）のポート」も必要です。これは OS が動的に空きポートを選んで割り当てます。
      </p>
      <pre><code>{`あなたのPC:54321  ←→  example.com:443
└── ephemeral
    ↑ OS が自動的に割り当てる`}</code></pre>
      <p>
        Linux のデフォルトは <code>32768-60999</code>、Windows は <code>49152-65535</code> あたりです。ブラウザでタブを大量に開くと、このポートが枯渇して通信できなくなる場合もあります（実用上はほぼ起きないが、サーバー側で大量にコネクションを張る用途では考慮が必要）。
      </p>

      <h3>実測: Windows で割り当てられるポートを見る</h3>
      <p>
        Windows では、一時ポートに使う範囲を <code>netsh</code> で確認できます。手元の Windows 11 の結果です（2026年12月12日）。
      </p>
      <pre><code>{`> netsh int ipv4 show dynamicport tcp

Protocol tcp Dynamic Port Range
---------------------------------
Start Port      : 49152
Number of Ports : 16384`}</code></pre>
      <p>
        49152 から 16384 個、つまり <strong>49152〜65535</strong> で、IANA の「Dynamic / Private」区分とぴったり一致しています。UDP も同じ範囲でした。
      </p>
      <p>
        次に、Node.js から secutils.jp の 443 番へ5回続けて接続し、OS がクライアント側に割り当てたポートを表示しました（自宅 PC のアドレスは伏せています）。
      </p>
      <pre><code>{`client （自宅PC）:50362 -> 216.198.79.1:443
client （自宅PC）:50363 -> 216.198.79.1:443
client （自宅PC）:50364 -> 216.198.79.1:443
client （自宅PC）:50365 -> 216.198.79.1:443
client （自宅PC）:50366 -> 216.198.79.1:443`}</code></pre>
      <p>
        サーバー側は毎回 443 番で同じですが、クライアント側は 50362, 50363, … と接続ごとに別の番号が割り当てられました。どれも上の範囲に入っています。1つの通信は「送信元IP・送信元ポート・宛先IP・宛先ポート」の4つの組（と TCP/UDP の種別）で区別されるので、同じサイトへの接続が5本同時にあっても、クライアント側のポートが違えば混ざりません。
      </p>
      <p>
        なお今回の観測では番号が1ずつ増えていましたが、一時ポートの番号が推測しやすいと、外部から通信に割り込む攻撃（DNS のキャッシュポイズニングなど）の成功率が上がります。そのため RFC 6056 は、送信元ポートの選び方を推測されにくくすることを推奨しており、DNS のリゾルバのように狙われやすいソフトウェアは、自分で送信元ポートをランダムに選ぶのが一般的です。
      </p>

      <h3>1つの接続を両側から見る</h3>
      <p>
        同じ PC の中で、3000 番で待ち受けるサーバー（開発中の Next.js と同じ番号）を立てて接続し、PowerShell の <code>Get-NetTCPConnection</code> で状態を表示しました（関係する行の抜粋）。
      </p>
      <pre><code>{`LocalAddress LocalPort RemoteAddress RemotePort       State
------------ --------- ------------- ----------       -----
127.0.0.1         3000 0.0.0.0                0      Listen
127.0.0.1         3000 127.0.0.1          50367 Established
127.0.0.1        50367 127.0.0.1           3000 Established`}</code></pre>
      <ul>
        <li>
          <strong>Listen</strong>: サーバーが 3000 番で「受付窓口を開けて待っている」状態。相手はまだ決まっていないので 0.0.0.0:0
        </li>
        <li>
          <strong>Established（サーバー側）</strong>: 3000 番の窓口に、50367 番から来た接続がつながった
        </li>
        <li>
          <strong>Established（クライアント側）</strong>: 同じ接続を、クライアントの 50367 番の側から見た行。送信元と宛先が入れ替わっている
        </li>
      </ul>
      <p>
        サーバーの待ち受けは固定の番号（3000）、クライアントは一時ポート（50367）という役割分担が、1つの接続の両端としてそのまま見えます。「ポートが開いている」とは、この <strong>Listen の行がある</strong>ということです。
      </p>
      <p>
        ちなみに secutils.jp では、80 番（HTTP）に接続すると <code>308 Permanent Redirect</code> で <code>https://secutils.jp/</code> へ転送され、ページ本体は 443 番（HTTPS）からだけ返ります。80 番は「HTTPS へ案内するためだけの窓口」として開いている、ということです。
      </p>

      <h2>ポートスキャンの基本</h2>
      <p>
        セキュリティ調査の入口となるのが <strong>ポートスキャン</strong>です。「サーバーのどのポートが開いているか」を調べる行為で、定番ツールは <strong>nmap</strong>。
      </p>
      <pre><code>{`# 一般的なスキャン（top 1000 ポート）
nmap example.com

# 特定ポートのみ
nmap -p 22,80,443 example.com

# UDP スキャン（遅い）
nmap -sU -p 53,123 example.com

# サービス検出 + バージョン特定
nmap -sV example.com`}</code></pre>
      <p>
        ⚠ <strong>許可なく他人のサーバーをスキャンするのは法的にグレー〜違法</strong>です。学習目的なら自宅 LAN や <code>scanme.nmap.org</code>（Nmap 公式が用意した練習用ホスト）で試してください。
      </p>

      <h2>セキュリティ視点: ポートを「閉じる」</h2>
      <p>
        サーバー運用で最重要の習慣の 1 つが <strong>「使わないポートを閉じる」</strong> ことです。攻撃者が侵入経路として使えるポートが少ないほど、攻撃面（attack surface）が小さくなります。
      </p>
      <ul>
        <li>
          <strong>クラウドのセキュリティグループ / ファイアウォール</strong> でインバウンドを 22 / 443 のみに絞る
        </li>
        <li>
          管理用ポート（DB の 3306、Redis の 6379 等）は<strong>絶対にインターネットに公開しない</strong>。VPC 内部 / SSH トンネル経由のみ
        </li>
        <li>
          SSH ポート（22）を別番号に変えるのは<strong>セキュリティ強化にはならない</strong>（運用ノイズが減るだけ）。SSH 鍵認証 / Fail2ban の方が本質
        </li>
      </ul>

      <h2>おわりに</h2>
      <p>
        ポート番号は「サーバーが家、サービスが家の中の各部屋、ポートが部屋のドア番号」と例えるとイメージしやすいです。アクセス制御を考えるときは、<strong>「どのドアを誰に開けるか」</strong>を意識すると、ファイアウォール設計の話が腹落ちしやすくなります。
      </p>
    </ArticleLayout>
  );
}
