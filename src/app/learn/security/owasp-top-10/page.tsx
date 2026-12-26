import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

/* =======================================================================
   OWASP Top 10 入門 — 2025年版に全面更新（2026-12-05）
   ・一次情報: https://owasp.org/Top10/2025/ の Introduction と A01〜A10 の各ページを取得して確認。
   ・2021→2025 の変更（公式 Introduction「What's changed」より）:
       - 新設2: A03 Software Supply Chain Failures（A06:2021 Vulnerable and Outdated
         Components の拡張）、A10 Mishandling of Exceptional Conditions
       - 統合1: SSRF（A10:2021）が A01 Broken Access Control へ
       - 順位: Misconfiguration 5→2 / Crypto 2→4 / Injection 3→5 / Insecure Design 4→6
       - 名称変更: A07 Authentication Failures（旧 Identification and ...）、
         A08 Software "or" Data（旧 and）、A09 Logging & "Alerting"（旧 Monitoring）
   ・Injection の CWE 数は Introduction=38 と A05 ページ=37 で食い違うため書かない。
   ・公開日は公式ページに明記がないため書かない（「2025年版」とだけ表記）。
   ======================================================================= */

const article = getArticle("security", "owasp-top-10")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>OWASP Top 10 とは</h2>
      <p>
        <strong>OWASP（Open Worldwide Application Security Project）</strong>は Web アプリケーションセキュリティのオープンコミュニティで、ボランティアによって運営されています。彼らが数年に一度公開する <strong>Top 10</strong> は、世界中の脆弱性データを集計して「実務で本当に多発している Web リスクの上位10カテゴリ」を示したもので、<strong>事実上の業界標準</strong>として ISO 27001 や PCI DSS の参照資料にも組み込まれています。
      </p>
      <p>
        本記事は、最新版の <strong>OWASP Top 10:2025</strong> の10項目を初学者向けに俯瞰します。2021年版から<strong>2つのカテゴリが新設され、1つが統合</strong>されたので、2021年版で覚えた人は最初の対応表だけでも確認しておくと混乱しません。
      </p>
      <p>
        なお、Top 10 は<strong>データだけで機械的に決めたランキングではありません</strong>。公式の説明では、提供されたデータから12カテゴリを順位づけし、残りの2つはコミュニティ調査の回答で選んでいます。データに現れにくいが重要なリスク（ログ・アラートやサプライチェーン）を拾うための仕組みです。
      </p>

      <h2>2021年版から何が変わったか</h2>
      <table>
        <thead>
          <tr><th>2025年版</th><th>2021年版</th><th>変化</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>A01</strong> Broken Access Control</td>
            <td>A01</td>
            <td>1位を維持。<strong>SSRF（2021年版 A10）がここに統合</strong></td>
          </tr>
          <tr>
            <td><strong>A02</strong> Security Misconfiguration</td>
            <td>A05</td>
            <td><strong>5位 → 2位に上昇</strong></td>
          </tr>
          <tr>
            <td><strong>A03</strong> Software Supply Chain Failures</td>
            <td>A06（の拡張）</td>
            <td><strong>新設</strong>。「古い・脆弱なコンポーネント」を、依存関係・ビルド・配布の全体に広げた</td>
          </tr>
          <tr>
            <td><strong>A04</strong> Cryptographic Failures</td>
            <td>A02</td>
            <td>2位 → 4位</td>
          </tr>
          <tr>
            <td><strong>A05</strong> Injection</td>
            <td>A03</td>
            <td>3位 → 5位</td>
          </tr>
          <tr>
            <td><strong>A06</strong> Insecure Design</td>
            <td>A04</td>
            <td>4位 → 6位</td>
          </tr>
          <tr>
            <td><strong>A07</strong> Authentication Failures</td>
            <td>A07</td>
            <td>順位維持。名称から「Identification」が外れた</td>
          </tr>
          <tr>
            <td><strong>A08</strong> Software or Data Integrity Failures</td>
            <td>A08</td>
            <td>順位維持。名称の and が or に</td>
          </tr>
          <tr>
            <td><strong>A09</strong> Security Logging &amp; Alerting Failures</td>
            <td>A09</td>
            <td>順位維持。「Monitoring」が<strong>「Alerting」</strong>に</td>
          </tr>
          <tr>
            <td><strong>A10</strong> Mishandling of Exceptional Conditions</td>
            <td>—</td>
            <td><strong>新設</strong>。エラー処理の不備・論理エラー・フェイルオープン</td>
          </tr>
        </tbody>
      </table>
      <p>
        読み取れる大きな流れは2つです。1つは<strong>「コードの書き方」より「設定」と「調達」のリスクが上がった</strong>こと（設定ミスが2位、サプライチェーンが3位）。もう1つは、Injection や暗号の失敗が<strong>なくなったのではなく、相対的に下がった</strong>ことです。Injection は今も最も多くの CVE が紐づくカテゴリで、2026年11月の楽天証券の情報漏えいのように、大規模な被害の入口にもなっています。
      </p>

      <h2>A01: Broken Access Control（アクセス制御の不備）</h2>
      <p>
        2021年版に続いて<strong>1位</strong>です。公式によると、<strong>テストしたアプリケーションの100%で、何らかのアクセス制御の不備が見つかって</strong>います。データ上の発生件数も全カテゴリで最多です。「ログインしているユーザー X が、ユーザー Y のデータを閲覧・編集できてしまう」が典型です。
      </p>
      <ul>
        <li>URL の <code>/users/123/profile</code> の <code>123</code> を <code>456</code> に変えると他人のページが見える（IDOR）</li>
        <li>管理画面 <code>/admin</code> がリンク無いだけで認証チェックされていない</li>
        <li>API で「自分のデータだけ返す」ロジックを忘れて全件返してしまう</li>
        <li><strong>SSRF</strong>: サーバーに任意の URL を取得させ、内部ネットワークやクラウドのメタデータへアクセスさせる（2025年版でこのカテゴリに統合）</li>
        <li><strong>CSRF</strong>: ログイン中の利用者に、意図しない操作を送信させる（代表的な CWE として明記）</li>
      </ul>
      <p>
        SSRF が統合されたのは、本質が「本来アクセスできない場所に、サーバーの権限でアクセスできてしまう」という<strong>アクセス制御の問題</strong>だからです。例えば次のようなプレビュー機能で、攻撃者が <code>http://169.254.169.254/latest/meta-data/iam/security-credentials/</code>（AWS インスタンスメタデータ）を渡すと、サーバーが内部から一時クレデンシャルを取得して返してしまいます（Capital One 事件型）。
      </p>
      <pre><code>{`// プレビュー機能で任意URLをfetch
const url = req.body.url
const html = await fetch(url).then(r => r.text())`}</code></pre>
      <p>
        <strong>対策の要点</strong>: 「URL に出てる ID は信用しない」が鉄則。<strong>すべての操作で「セッション上のユーザーがそのリソースに権限を持つか」をサーバー側で必ず確認</strong>します。デフォルト拒否、許可リスト方式、ログ監査。SSRF には<strong>取得先 URL の許可リスト</strong>、内部ネットワーク・メタデータへの通信の遮断、IMDSv2 の強制が効きます。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/ssrf">SSRF の仕組みと対策</Link> · <Link href="/learn/security/csrf">CSRF の仕組みと対策</Link> · <Link href="/learn/security/zero-trust-security">ゼロトラストの考え方</Link>
      </p>

      <h2>A02: Security Misconfiguration（セキュリティ設定ミス）</h2>
      <p>
        <strong>5位から2位に上がった</strong>カテゴリです。公式は、ソフトウェアの振る舞いが<strong>設定で決まる部分</strong>が増え続けているので驚くことではない、と説明しています。こちらもテストしたアプリケーションの100%で何らかの設定ミスが見つかっています。コードは正しいのに、サーバー・フレームワーク・クラウドの設定で穴を開けてしまうケースです。
      </p>
      <ul>
        <li>本番にデバッグモードが有効でスタックトレースが出ている</li>
        <li>S3 バケットがパブリック公開</li>
        <li>不要なサービス（管理ポート、デフォルト管理者アカウント）が開いたまま</li>
        <li>CSP / HSTS / X-Frame-Options 等のセキュリティヘッダ未設定</li>
        <li>XML 外部実体参照（<strong>XXE</strong>）を許したままの XML パーサー（代表的な CWE として明記）</li>
        <li><strong>WAF を入れたのに、WAF を経由しない経路が塞がれていない</strong>（2026年の楽天証券の事案の原因の1つ）</li>
      </ul>
      <p>
        <strong>対策の要点</strong>: <strong>「最小権限」「不要なものは無効化」</strong>。Infrastructure as Code（Terraform 等）で設定を版管理し、定期スキャンで逸脱を検出します。本番だけでなく<strong>ステージングや検証環境も同じ基準で</strong>設定するのが、2026年の事案から得られる教訓です。本サイト自身も securityheaders.com で A 評価を維持しています。
      </p>
      <p>
        実際に CSP などのセキュリティヘッダーを自分で設定してみると、<strong>「厳しくすればするほど安全」という単純な話ではない</strong>と感じます。本サイトも現状は CSP で <code>unsafe-inline</code> を許容して A 評価にとどめており、A+ 相当にするには nonce/hash 方式へ切り替える必要がありますが、それは静的化のメリットとのトレードオフです。セキュリティ設定は<strong>サイトの機能や外部サービスとの兼ね合い</strong>を見ながら決めるものだと、手を動かして初めて実感しました。実際に一度厳しめの CSP を試して外部スクリプトの読み込みがブロックされ、ブラウザのコンソールに違反エラーが並んだこともあります。「セキュリティを強くしただけなのにサイトが壊れるのか」と感じたその経緯は、<Link href="/learn/security/http-security-headers">HTTP セキュリティヘッダー詳解</Link> の方に詳しくまとめています。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/http-security-headers">HTTP セキュリティヘッダー詳解</Link> · <Link href="/learn/security/clickjacking">クリックジャッキング</Link> · <Link href="/tools/security-headers">Security Headers Analyzer（採点ツール）</Link> · <Link href="/learn/security/rakuten-securities-data-breach-2026">楽天証券の情報漏えい（WAF迂回）</Link>
      </p>

      <h2>A03: Software Supply Chain Failures（ソフトウェアサプライチェーンの失敗）</h2>
      <p>
        <strong>2025年版の新設カテゴリ</strong>です。2021年版の「Vulnerable and Outdated Components（古い・脆弱なコンポーネント）」を拡張し、<strong>既知の脆弱性がある部品を使うことだけでなく、ソフトウェアの構築・配布・更新の過程全体での侵害</strong>を対象にしました。コミュニティ調査では<strong>回答者のちょうど50%が1位に挙げ</strong>ています。
      </p>
      <p>
        公式は、このカテゴリはデータ上の発生件数が最も少ない一方で、それは<strong>テストが追いついていないため</strong>だろうと書いています。実際、公式が挙げる「脆弱な状態」には次のようなものが並びます。
      </p>
      <ul>
        <li>直接使っている部品だけでなく、<strong>間接（推移的）依存のバージョンまで追跡していない</strong></li>
        <li>IDE・IDE 拡張機能・コードリポジトリ・イメージやライブラリのリポジトリなど、<strong>サプライチェーン上の変更を記録・管理していない</strong></li>
        <li><strong>1人でコードを書いて本番まで反映できてしまう</strong>（職務分離がない）</li>
        <li><strong>CI/CD パイプラインのセキュリティが、それがビルド・デプロイするシステムより弱い</strong></li>
        <li>パッチ適用が月次・四半期のタスクで、<strong>数日〜数か月の不要な露出期間</strong>がある</li>
      </ul>
      <p>
        <strong>対策の要点</strong>: <strong>SBOM（ソフトウェア部品表）</strong>を一元管理し、間接依存まで追跡します。未使用の依存は削除し、CVE・NVD・OSV を継続監視します。部品は公式の入手元から取得し、署名付きパッケージを優先します。リポジトリ・開発端末・CI/CD には MFA と最小権限を適用し、環境ごとにスコープしたシークレットや改ざん検知できるログを使います。公式は<strong>全システムへの同時更新を避け、段階的ロールアウトやカナリアで露出を限定する</strong>ことも挙げています。
      </p>
      <p>
        本サイトでも、2026年8月の npm ワーム事件を記事にするために lockfile を調べたところ、<strong>汚染されたパッケージ（keyv / flat-cache / file-entry-cache）が ESLint 経由の間接依存として入っていました</strong>。直接は1つも使っていないパッケージです。公開日を確認して汚染版ではないと分かりましたが、<strong>「自分で入れた覚えのないもの」が普通に入っている</strong>ことを実感した出来事でした。A03 が「間接依存まで追跡しているか」を最初に挙げている理由が、身をもって分かりました。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/supply-chain-attacks">サプライチェーン攻撃の6類型と防御</Link> · <Link href="/learn/security/supply-chain-2026-provenance">サプライチェーン攻撃2026後半（署名も来歴も有効なまま汚染）</Link> · <Link href="/learn/security/vulnerability-prioritization">脆弱性の優先順位づけ（CVSS・EPSS・KEV）</Link>
      </p>

      <h2>A04: Cryptographic Failures（暗号化の失敗）</h2>
      <p>
        <strong>2位から4位に下がった</strong>カテゴリです。暗号化がない、弱い、鍵が漏れる、といった失敗を扱います。2025年版で特徴的なのは、公式が<strong>最も多い CWE のうち3つが「弱い疑似乱数生成器の使用」に関するもの</strong>だと明記している点です（CWE-331 エントロピー不足、CWE-1241 予測可能な乱数アルゴリズム、CWE-338 暗号学的に弱い PRNG）。
      </p>
      <ul>
        <li>ログインページが HTTP（盗聴可能）</li>
        <li>パスワードを <strong>MD5 や SHA-1 で生のハッシュ保存</strong>（GPU で即時総当たり）</li>
        <li>古い TLS 1.0 / 1.1 で運用</li>
        <li>独自暗号アルゴリズム（ほぼ確実に弱い）</li>
        <li><strong>トークンやパスワードの生成に <code>Math.random()</code> のような暗号用でない乱数を使う</strong></li>
      </ul>
      <p>
        <strong>対策の要点</strong>: 通信は <strong>TLS 1.2 以上必須 + HSTS</strong>。パスワード保存は <strong>bcrypt / scrypt / Argon2</strong>。一般データ暗号化は <strong>AES-GCM</strong> 等の認証付き暗号。<strong>秘密に関わる乱数は必ず暗号学的に安全な乱数生成器</strong>（ブラウザなら <code>crypto.getRandomValues</code>）から取ります。「自作するな、標準ライブラリを使え」。
      </p>
      <p>
        この「弱い乱数」の項目は、本サイトの設計そのものに関わっています。パスワード生成ツールでは <strong><code>Math.random()</code> を使わず <code>crypto.getRandomValues</code> を使い</strong>、さらに文字種から1文字を選ぶときは <strong>rejection sampling でモジュロバイアスを除いて</strong>います。乱数を文字数で割った余りをそのまま使うと、特定の文字がわずかに出やすくなるためです。正直、作った当初は「そこまで気にする必要があるのか」と思っていましたが、2025年版で弱い乱数が A04 の中心として名指しされたのを見て、やっておいてよかったと感じました。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/password-hashing">パスワードハッシュの選び方</Link> · <Link href="/learn/security/password-strength">パスワード強度</Link> · <Link href="/learn/security/public-key-crypto">公開鍵暗号</Link> · <Link href="/learn/network/https-tls">HTTPS と TLS</Link> · <Link href="/tools/password-generator">Password Generator</Link>
      </p>

      <h2>A05: Injection（インジェクション）</h2>
      <p>
        <strong>3位から5位に下がりました</strong>が、公式によると<strong>全カテゴリで最も多くの CVE が紐づく</strong>カテゴリです。テストしたアプリケーションの100%で何らかのインジェクションが検査されています。公式は中身を「高頻度・低影響の XSS（CVE 3万件超）」から「低頻度・高影響の SQL インジェクション（CVE 1.4万件超）」まで、と整理しています。XSS の CVE が膨大なために、カテゴリ全体の平均影響度が下がって見える点に注意してください。
      </p>
      <p>
        共通点は「ユーザー入力を、別の言語の構文として解釈する場所にそのまま流し込んだ」ことです。
      </p>
      <ul>
        <li>SQLi: <code>{`"SELECT * FROM users WHERE id = " + req.query.id`}</code></li>
        <li>OS コマンド: <code>{`exec("ping " + req.query.host)`}</code></li>
        <li>XSS: <code>{`html = "<p>" + userInput + "</p>"`}</code></li>
      </ul>
      <p>
        <strong>対策の要点</strong>: <strong>パラメータ化クエリ（プリペアドステートメント）</strong>と<strong>出力時エスケープ</strong>。「文字列連結で組み立てない」が原則です。ORM、テンプレートエンジンを通すこと。さらに DB 接続ユーザーを最小権限にしておけば、脆弱性があっても被害を「データの読み出し」までに抑えやすくなります。
      </p>
      <p>
        本サイトを作りながら実感したのは、<strong>セキュリティツール系のサイトは「ユーザーが入力した値そのものが攻撃用の文字列になり得る」</strong>点で一般的な Web サイトと少し事情が違うということです。JSON 整形ツールや Regex テスターのように入力をそのまま画面に表示するツールでは、「自分専用のツールならそこまで気にしなくても」と思いかけたこともありましたが、公開サイトである以上は<strong>入力値を HTML として解釈させない・必要に応じてエスケープする</strong>ことを、機能を1つ作るたびに意識するようになりました。
      </p>
      <p>
        2026年12月26日には、攻撃用の文字列を全ツールの入力欄に入れて、HTML として解釈されないかをまとめて確かめました（結果は <Link href="/learn/security/xss">XSS の解説</Link>に載せています）。本サイトは React（JSX）で作られているため、変数をそのまま表示する分には基本的に自動でエスケープされますが、それを知って「React だから XSS は大丈夫」と一瞬油断しかけたこともあります。<code>dangerouslySetInnerHTML</code> のような自動エスケープを外す仕組みを使えば話は別ですし、外部の HTML を扱う場面では別途注意が必要です。<strong>「フレームワークがどこまで守ってくれて、どこから先は自分の責任か」</strong>を線引きして意識するようになったのは、インジェクションを実際に自分のサイトに当てはめて考えた結果です。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/xss">XSS の基礎と防御</Link> · <Link href="/learn/security/sql-injection">SQL インジェクション</Link> · <Link href="/learn/security/rakuten-securities-data-breach-2026">楽天証券の情報漏えい（SQLインジェクションの実例）</Link>
      </p>

      <h2>A06: Insecure Design（セキュアでない設計）</h2>
      <p>
        2021年版で新設され、<strong>4位から6位に下がりました</strong>。公式は、脅威モデリングやセキュアな設計への関心が高まり、業界で目に見える改善があったと説明しています。コーディングミスではなく <strong>設計段階で抜けている脅威</strong>を扱い、アプリのビジネスロジックの欠陥（望ましくない状態遷移を定義していない等）も含みます。
      </p>
      <ul>
        <li>パスワードリセットを「秘密の質問」だけで通す（Q&amp;A は公開情報になりがち）</li>
        <li>レート制限なしで「年齢確認」だけで子供アカウント作成可</li>
        <li>無料試用を電話番号で識別 → SMS の使い捨て番号で無限取得可</li>
      </ul>
      <p>
        <strong>対策の要点</strong>: 設計レビューに <strong>脅威モデリング（STRIDE 等）</strong>を組み込む。ビジネス要件と一緒に「悪用シナリオ」も列挙する。実装前に「この機能を悪用されたら何が起きるか」を必ず議論します。
      </p>

      <h2>A07: Authentication Failures（認証の失敗）</h2>
      <p>
        <strong>7位を維持</strong>し、名称が「Identification and Authentication Failures」から短くなりました。公式は、標準化された認証フレームワークの普及が良い効果を生んでいるようだとしつつ、順位は2021年から変わっていないと書いています。代表的な CWE には、<strong>ハードコードされたパスワード・認証情報</strong>（CWE-259 / CWE-798）、証明書のホスト名不一致の検証不備（CWE-297）、セッション固定（CWE-384）が挙がっています。
      </p>
      <ul>
        <li>クレデンシャルスタッフィング（漏洩パスワード辞書での総当たり）に無防備</li>
        <li>セッション ID が予測可能 / URL に出ている</li>
        <li>パスワードリセットで脆弱なトークン</li>
        <li>多要素認証なし</li>
        <li><strong>ソースコードや設定ファイルにパスワード・API キーを直書き</strong></li>
      </ul>
      <p>
        <strong>対策の要点</strong>: <strong>強いパスワードポリシー + 漏洩パスワードチェック（HIBP API）</strong>、<strong>レート制限・アカウントロック</strong>、<strong>TOTP / FIDO2 (Passkey) による MFA</strong>、セッション ID は暗号学的に安全な乱数で生成します。認証情報は<strong>コードに書かず</strong>、シークレット管理の仕組みから渡します。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/mfa-totp-fido2">MFA / TOTP / FIDO2</Link> · <Link href="/learn/security/session-vs-jwt">セッション認証と JWT</Link> · <Link href="/learn/security/jwt-security-issues">JWT のセキュリティ問題</Link>
      </p>

      <h2>A08: Software or Data Integrity Failures（ソフトウェアまたはデータの整合性の失敗）</h2>
      <p>
        <strong>8位を維持</strong>。公式によると、A03 サプライチェーンより<strong>低いレイヤーで</strong>、信頼境界の維持と、ソフトウェア・コード・データの整合性検証に失敗する問題を扱います。代表的な CWE は、信頼できない場所の機能の取り込み（CWE-829）、動的に決まるオブジェクト属性の不適切な変更（CWE-915）、<strong>信頼できないデータの逆シリアライズ</strong>（CWE-502）です。
      </p>
      <ul>
        <li>CDN から JS を読み込むが <strong>SRI（Subresource Integrity）</strong>未設定で改ざん検出不可</li>
        <li>署名なしオートアップデート（SolarWinds 事件型）</li>
        <li>シリアライズデータの逆シリアライズで任意コード実行</li>
        <li>リクエストの値をそのままオブジェクトに一括代入し、本来変更できない属性（権限フラグ等）まで書き換えられる</li>
      </ul>
      <p>
        <strong>対策の要点</strong>: ライブラリは <strong>lockfile + ハッシュ検証</strong>、外部スクリプトは <strong>SRI</strong>、デプロイは<strong>署名済みアーティファクト</strong>。逆シリアライズは信頼できる入力のみ。一括代入は許可した属性だけに限定します。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/supply-chain-attacks">サプライチェーン攻撃</Link> · <Link href="/tools/sri-hash">SRI Hash Generator</Link>
      </p>

      <h2>A09: Security Logging &amp; Alerting Failures（ログ・アラートの不備）</h2>
      <p>
        <strong>9位を維持</strong>し、名称の「Monitoring」が<strong>「Alerting」</strong>に変わりました。公式はその理由を、関連するログイベントに対して適切な行動を起こさせる<strong>アラート機能の重要性を強調するため</strong>だと説明し、<strong>「優れたログもアラートがなければ、インシデントの特定にはほとんど役立たない」</strong>と書いています。データには現れにくく、コミュニティ調査で選ばれたのは3回目です。
      </p>
      <ul>
        <li>ログイン失敗・権限拒否・入力バリデーションエラーが記録されていない</li>
        <li>ログにパスワードなどの機密情報が書かれている（CWE-532）</li>
        <li>ログへの出力時にエンコードせず、ログ自体を改ざん・偽装される（CWE-117）</li>
        <li><strong>ログは取っているが、誰にも通知されない</strong></li>
      </ul>
      <p>
        <strong>対策の要点</strong>: <strong>認証・権限・入力検証・サーバー側エラーは必ず記録</strong>し、中央集約型のログ基盤（ELK / CloudWatch / Datadog）で異常を<strong>検知したら人に届く</strong>ようにします。インシデント対応プレイブックも事前に用意しておきます。
      </p>
      <p>
        名称変更の意味は、実際の事案を見るとよく分かります。2026年の楽天証券の事案では、不正アクセスの開始から気づくまでに20日かかり、その間に顧客情報の持ち出しが2回起きていました。同社は原因の1つに「ステージング環境の監視頻度が本番と同等でなかった」ことを挙げています。<strong>ログがあることと、異常に気づけることは別物</strong>です。
      </p>
      <p className="text-sm">
        関連: <Link href="/learn/security/incident-response-guide">インシデント対応の進め方</Link>
      </p>

      <h2>A10: Mishandling of Exceptional Conditions（例外的な状況の不適切な処理）</h2>
      <p>
        <strong>2025年版の新設カテゴリ</strong>で、24の CWE を含みます。不適切なエラー処理、論理エラー、<strong>フェイルオープン</strong>（失敗したときに「許可」側に倒れる）など、システムが遭遇する異常な状況から生じる問題を扱います。以前は「コード品質の低さ」に分類されていた CWE の一部を、より具体的な指針を示せるように独立させたものです。
      </p>
      <p>
        公式は、失敗のパターンを3つに整理しています。<strong>異常な状況が起きるのを防げない</strong>、<strong>起きていることを検知できない</strong>、<strong>起きた後にうまく対応できない</strong>、のいずれか（または複数）です。
      </p>
      <ul>
        <li><strong>詳細なエラーをそのまま利用者に返す</strong>（CWE-209）。DB エラーの全文が見えると、攻撃者はわざとエラーを起こして SQL インジェクションを組み立てる手がかりにする</li>
        <li><strong>権限チェックで例外が起きたときに、処理がそのまま通る</strong>（CWE-636 フェイルオープン）</li>
        <li><strong>複数ステップの取引の途中で中断される</strong>と、「引き落としは済んだが入金されていない」ような不整合が残る</li>
        <li>アップロード時の例外でリソースを解放せず、繰り返すうちにリソースが枯渇してサービスが止まる</li>
      </ul>
      <p>
        <strong>対策の要点</strong>: 例外は<strong>発生した場所で捕捉して処理</strong>し、利用者には分かりやすいエラーを返し、ログを取り、必要ならアラートを出します。取引の途中で失敗したら<strong>全体をロールバックしてやり直す</strong>（フェイルクローズ）。公式は<strong>「IT において無制限であるべきものは何もない」</strong>として、レート制限・リソースクォータ・スロットリングで異常な状況そのものを起こしにくくすることも挙げています。エラー処理はアプリ内で1か所に集約し、毎回同じ方法で行うのが理想です。
      </p>

      <h2>使い方: チェックリストとして</h2>
      <p>
        OWASP Top 10 は<strong>「これだけ守れば安全」というリストではない</strong>点に注意。あくまで「最頻出のカテゴリ」であって、業界・サービス特性によっては他のリスクが上回ることも普通にあります。とはいえ、新規プロジェクトの設計レビューや既存システムの自己診断には<strong>最良の出発点</strong>です。
      </p>
      <p>
        実務での使い方の例：
      </p>
      <ol>
        <li>新機能の設計時、10項目をチェックリストで通す</li>
        <li>外部監査・ペネトレ依頼前のセルフチェック</li>
        <li>セキュリティ研修の構成テンプレ</li>
        <li>SOC 2 / ISO 27001 等のコンプライアンス文書の参照</li>
      </ol>
      <p>
        2021年版を参照している社内文書やチェックリストがある場合は、少なくとも次の3点を見直してください。<strong>SSRF の項目は A01 に移った</strong>、<strong>「古いコンポーネント」は A03 サプライチェーンとして範囲が広がった</strong>（CI/CD・開発端末・IDE 拡張まで含む）、<strong>A10 に例外処理が新しく入った</strong>、の3点です。
      </p>

      <h2>おわりに</h2>
      <p>
        OWASP Top 10 はWebセキュリティの<strong>共通言語</strong>。エンジニア・PM・経営層が同じ用語で会話するために整備されているとも言えます。2025年版で設定ミスとサプライチェーンが上位に来たのは、<strong>「自分が書いたコード」以外の部分</strong>——設定、依存パッケージ、ビルドの仕組み——が攻撃面の大きな割合を占めるようになった現実を映しています。各項目を深掘りした記事は関連リンクから掘り下げてみてください。
      </p>
      <h2>参考（一次情報）</h2>
      <ul>
        <li>
          <a href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener noreferrer">
            OWASP Top 10:2025（公式）
          </a>
          ── 各カテゴリの説明、代表的な CWE、対策、攻撃シナリオ
        </li>
        <li>
          <a href="https://owasp.org/Top10/2025/0x00_2025-Introduction/" target="_blank" rel="noopener noreferrer">
            OWASP Top 10:2025 Introduction
          </a>
          ── 2021年版からの変更点（新設2・統合1）、順位づけの方法（データで12カテゴリ、コミュニティ調査で2カテゴリ）
        </li>
        <li>
          <a href="https://cheatsheetseries.owasp.org/" target="_blank" rel="noopener noreferrer">
            OWASP Cheat Sheet Series（各リスクの実装ガイド）
          </a>
        </li>
      </ul>
    </ArticleLayout>
  );
}
