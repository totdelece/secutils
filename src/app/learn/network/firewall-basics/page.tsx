import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("network", "firewall-basics")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>「ファイアウォール」と一言で済ませがちだけど</h2>
      <p>
        会社の PC にも、家庭ルーターにも、AWS のセキュリティグループにも「ファイアウォール」という言葉が出てきます。が、それぞれ<strong>守る範囲も動作原理も違うもの</strong>です。
      </p>
      <p>
        この記事では、ファイアウォールの 3 世代分類と、ホストベース vs ネットワークベース、現代のクラウド時代における意味を初学者向けに整理します。
      </p>

      <h2>第1世代: パケットフィルタ（ステートレス）</h2>
      <p>
        最も古典的なファイアウォール。<strong>パケットの IP / ポートを見て、許可/拒否を決める</strong>だけのシンプルな仕組みです。
      </p>
      <pre><code>{`ルール例:
ALLOW src=any           dst=10.0.0.5  port=80    proto=TCP
ALLOW src=any           dst=10.0.0.5  port=443   proto=TCP
DENY  src=any           dst=10.0.0.5  port=any   proto=any`}</code></pre>
      <p>
        各パケットを単独で評価するため<strong>「ステートレス」</strong>と呼ばれます。Cisco ルーターの ACL（Access Control List）が代表例。
      </p>
      <p>
        メリット：シンプル・高速・処理が軽い<br/>
        デメリット：戻りパケットの扱いが不器用、TCP の状態を追えない
      </p>

      <h3>戻りパケット問題</h3>
      <p>
        例えば「内側から外への HTTP は許可」したい場合、ステートレスではどうやって戻りパケットを受け入れるかが難題です。「TCP ACK ビットが立っているもの」だけ許可する等のヒューリスティクスを使うのですが、攻撃者がこれを偽装することもできてしまいます。
      </p>

      <h2>第2世代: ステートフル インスペクション</h2>
      <p>
        各 TCP コネクションの状態を覚えておき、<strong>「これは内側から張った通信の戻りパケットだから OK」</strong>と判断できる仕組みが <strong>ステートフルファイアウォール</strong>です。
      </p>
      <pre><code>{`内側から外への新規接続を ALLOW
   ↓ 同時にルーターが「コネクションテーブル」に登録
   src=10.0.0.5:54321 → dst=example.com:443 (ESTABLISHED)

戻りパケットが届く
   ↓ コネクションテーブルにマッチ → 自動的に通す`}</code></pre>
      <p>
        現代の家庭ルーター・AWS Security Group・Linux iptables（の <code>state</code> モジュール）はすべてステートフルです。「アウトバウンドだけ許可していれば、レスポンスは自動で通る」のはこのおかげです。
      </p>

      <h2>第3世代: アプリケーション層ファイアウォール（次世代 FW / WAF）</h2>
      <p>
        IP/ポートだけでなく、<strong>HTTP の中身まで見て判断する</strong>ファイアウォール。L7 で動くので、「URL パスごとの許可/拒否」「特定の SQL インジェクション攻撃文字列をブロック」のような細かい制御が可能です。
      </p>
      <ul>
        <li>
          <strong>WAF（Web Application Firewall）</strong>: HTTP/HTTPS 専門。AWS WAF / Cloudflare WAF / ModSecurity
        </li>
        <li>
          <strong>NGFW（Next-Generation Firewall）</strong>: アプリ識別 + IPS + アンチウイルスを統合。Palo Alto Networks / Fortinet 等
        </li>
        <li>
          <strong>IDS / IPS</strong>: 侵入検知/防御。シグネチャベース（Snort、Suricata）
        </li>
      </ul>

      <h2>ホストベース vs ネットワークベース</h2>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>ホストベース</th>
            <th>ネットワークベース</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>導入場所</td>
            <td>各サーバー / PC 内</td>
            <td>ネットワーク境界の機器</td>
          </tr>
          <tr>
            <td>例</td>
            <td>iptables / nftables / Windows Defender FW</td>
            <td>クラウドの SG、専用 FW アプライアンス</td>
          </tr>
          <tr>
            <td>強み</td>
            <td>細かい個別制御</td>
            <td>一括管理、性能</td>
          </tr>
          <tr>
            <td>弱み</td>
            <td>各台で個別運用が必要</td>
            <td>横移動（lateral movement）に弱い</td>
          </tr>
        </tbody>
      </table>
      <p>
        実運用では<strong>両者を組み合わせて多層防御</strong>するのがセオリーです。
      </p>

      <h2>クラウド時代のファイアウォール</h2>
      <p>
        AWS / GCP / Azure では伝統的なファイアウォールアプライアンスは登場せず、代わりに<strong>論理的なセキュリティポリシー</strong>として実装されています：
      </p>
      <ul>
        <li>
          <strong>Security Group（AWS）</strong>: ENI 単位のステートフル FW。allow ルールのみ（deny は書けない）
        </li>
        <li>
          <strong>Network ACL（AWS）</strong>: サブネット単位のステートレス FW。allow と deny 両方書ける
        </li>
        <li>
          <strong>Firewall Rules（GCP）</strong>: VPC 全体に対するルール
        </li>
        <li>
          <strong>NSG（Azure）</strong>: NIC / サブネット単位
        </li>
      </ul>
      <p>
        これらをコード（Terraform / CloudFormation 等）で管理する <strong>Infrastructure as Code</strong> が標準になっています。
      </p>

      <h2>WAF が守るもの・守らないもの</h2>
      <p>
        WAF は<strong>「Web 層の攻撃」</strong>に特化しています：
      </p>
      <h3>WAF が得意</h3>
      <ul>
        <li>SQL インジェクションのシグネチャマッチ</li>
        <li>XSS（Cross-Site Scripting）の検出</li>
        <li>DDoS 緩和（レート制限）</li>
        <li>OWASP Top 10 系の攻撃</li>
      </ul>
      <h3>WAF が苦手</h3>
      <ul>
        <li>ビジネスロジックの脆弱性（権限昇格・水平権限突破等）</li>
        <li>暗号化トラフィック内の精密な検査（TLS 終端が必要）</li>
        <li>0day 攻撃（シグネチャがない）</li>
      </ul>
      <p>
        <strong>WAF は補助輪</strong>であり、アプリ自体のセキュリティ実装が本丸であることは忘れないでください。
      </p>

      <h2>「全許可」「全拒否」の哲学</h2>
      <p>
        ファイアウォールルールの設計には 2 つの基本姿勢があります：
      </p>
      <ul>
        <li>
          <strong>デフォルト拒否（allow-list）</strong>: 必要なものだけ許可、それ以外は全部 deny。<strong>セキュリティの原則</strong>
        </li>
        <li>
          <strong>デフォルト許可（deny-list）</strong>: 危険なもののみブロック。穴を見落としやすい
        </li>
      </ul>
      <p>
        本番環境ではほぼ常に<strong>デフォルト拒否</strong>が正解です。「足りないものに気づく」運用負荷より、「気づかないうちに開いていた穴」のリスクの方が遥かに高いからです。
      </p>

      <h2>実測: 手元の PC とこのサイトで確かめる</h2>
      <p>
        ここまでの話が実際の環境でどう見えるかを、2026年12月12日に確かめました。
      </p>

      <h3>Windows のファイアウォールは「受信は拒否、送信は許可」</h3>
      <pre><code>{`> netsh advfirewall show allprofiles
（ドメイン・プライベート・パブリックの3つのプロファイルすべて）
State             オン
Firewall Policy   BlockInbound,AllowOutbound`}</code></pre>
      <p>
        Windows 11 の標準のファイアウォールは、3つのプロファイルすべてで<strong>受信はデフォルト拒否、送信はデフォルト許可</strong>でした。ブラウザで Web を見られるのは、自分から張った接続の戻りパケットを、ステートフルに通しているからです。上で説明した「デフォルト拒否」と「ステートフル」が、普段使いの PC でもそのまま使われています。
      </p>
      <p>
        ただし、有効な受信ルールを数えると <strong>241 件中 237 件が「許可」</strong>のルールでした。OS の機能やインストールしたアプリが、必要に応じて「この通信は受け付けてよい」という例外を追加していくためです。デフォルト拒否でも、例外が積み重なれば穴は増えます。ファイアウォールは一度設定して終わりではなく、<strong>許可ルールを定期的に見直す</strong>ことが大切だと分かる数字です。
      </p>

      <h3>「拒否（REJECT）」と「破棄（DROP）」は相手からどう見えるか</h3>
      <p>
        ファイアウォールが通信を止める方法には、「拒否したと相手に返事をする（REJECT）」と「何も返さずに捨てる（DROP）」の2つがあります。それぞれの見え方を Node.js で再現しました。
      </p>
      <pre><code>{`127.0.0.1:9    -> ECONNREFUSED  （9ms で即座に失敗）
192.0.2.1:443  -> 応答なし       （10秒待ってタイムアウト）`}</code></pre>
      <p>
        1つ目は、何も待ち受けていない自分の PC のポートへの接続です。OS がすぐに「接続を拒否した（TCP の RST）」と返すので、9ms で失敗が分かりました。REJECT のファイアウォールも、これと同じように即座に失敗を返します。2つ目は、説明用に予約されていて実在しないアドレス（<code>192.0.2.1</code>）への接続で、返事がまったく来ないため、10秒待ってタイムアウトになりました。DROP のファイアウォールの向こうにある機器は、外からはこう見えます。
      </p>
      <ul>
        <li>
          <strong>DROP の利点</strong>: 「そこに機器があるか」すら相手に分からず、ポートスキャンは1つ確かめるたびにタイムアウトまで待たされる
        </li>
        <li>
          <strong>REJECT の利点</strong>: 正規の利用者や社内のシステムがすぐに失敗に気づけるので、設定ミスの切り分けが早い
        </li>
      </ul>
      <p>
        インターネットに面した側は DROP、社内ネットワークの内側は REJECT、と使い分けるのが一般的です。
      </p>

      <h3>このサイトに「攻撃っぽい」リクエストを送ってみる</h3>
      <p>
        本サイト（Vercel で配信）に、SQL インジェクションや XSS、パストラバーサルに見える文字列を含むリクエストを送り、応答のステータスを確かめました（自分のサイトに対してだけ行っています）。
      </p>
      <pre><code>{`/                                        -> 200
/?id=1' OR '1'='1                         -> 200
/?q=<script>alert(1)</script>             -> 200
/..%2f..%2f..%2fetc%2fpasswd              -> 400  (X-Vercel-Error: BAD_REQUEST)`}</code></pre>
      <p>
        SQL インジェクションや XSS に見える文字列は、URL の後ろ（クエリ）に付けても普通に 200 が返りました。一方、<code>../</code> を符号化してパスに入れたリクエストは、<code>X-Vercel-Error: BAD_REQUEST</code> という応答ヘッダー付きの 400 で、サイトに届く前に Vercel の入口で拒否されていました。
      </p>
      <p>
        これは「Vercel のセキュリティが甘い」という意味ではありません。このサイトのページはビルド時に作った静的なもので、クエリの文字列をデータベースに渡したり画面に表示したりしないため、<code>{"' OR '1'='1"}</code> を送られても何も起きません。WAF のシグネチャで止めるべきかどうかは、<strong>その入力をアプリがどう処理するか</strong>で決まります。入力を処理しないページの前に WAF を置いても守るものはなく、逆に入力を処理するアプリでは、WAF に頼らずアプリ側でエスケープやプレースホルダを使うのが本筋、という上の説明の裏付けになっています。
      </p>

      <h2>実体験：Vercel を使っていて感じたファイアウォールとの距離感</h2>
      <p>
        Vercel を使って本サイトを公開しているため、一般的なサーバーを自分で構築するときのように、ファイアウォールの細かい設定を自分で管理する場面はそれほど多くありません。ただ、クラウドサービスの設定を見ていると、<strong>「どこまでアクセスを許可するか」という考え方は、セキュリティヘッダーなどの設定とも共通している</strong>と感じました。
      </p>
      <p>
        セキュリティを勉強する中で、ファイアウォールは「悪い通信を全部ブロックするもの」というより、上の<strong>デフォルト拒否</strong>の考え方の通り「必要な通信だけを許可して、それ以外を制限する」のが基本なんだと理解するようになりました。以前は「80番と443番を開ける」といった設定を単なる作業として見ていましたが、実際には「なぜこのポートを公開する必要があるのか」「この通信を本当に許可する必要があるのか」という視点で考えるものなんだと分かりました。Vercel のようなマネージドサービスでは自分で iptables などを設定する機会はありませんが、クラウドを使う場合でも、どこまで外部に公開するのかを意識することは重要だと感じています。
      </p>

      <h2>セキュリティグループ設計の例（AWS）</h2>
      <pre><code>{`Web サーバー SG:
  Inbound:
    - HTTPS (443/TCP) from 0.0.0.0/0       # ユーザーのブラウザ
    - SSH (22/TCP) from 踏み台 SG          # 管理アクセスは踏み台経由のみ
  Outbound:
    - HTTPS (443/TCP) to 0.0.0.0/0          # 外部 API 呼び出し
    - PostgreSQL (5432/TCP) to DB SG

DB SG:
  Inbound:
    - PostgreSQL (5432/TCP) from Web SG    # Web サーバーからのみ
  Outbound:
    - 必要なものだけ`}</code></pre>
      <p>
        DB に直接インターネットから繋がせない、SSH は踏み台のみ、というレイヤ分離が定石です。
      </p>

      <h2>おわりに</h2>
      <p>
        ファイアウォールは「ルールを作る → 動かす」のは簡単ですが、<strong>「適切な粒度のルールを設計する」</strong>のが本当の難しさです。最小権限の原則、デフォルト拒否、レイヤごとの責務分離、を意識すると、長期運用でも穴が空きにくいルール体系を維持できます。
      </p>
      <p>
        なお、IPアドレスとポートではなく<strong>HTTPの中身を見て制御したい</strong>場合や、アプリを直接インターネットに晒さずに公開したい場合は、プロキシが受け持つ領域になります。役割の切り分けは{" "}
        <Link href="/learn/network/proxy-vs-reverse-proxy">プロキシとリバースプロキシの違い</Link>{" "}
        で整理しています。
      </p>
    </ArticleLayout>
  );
}
