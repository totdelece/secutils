import type { Metadata } from "next";

export type ArticleCategory = "security" | "network";

export const articleCategoryLabels: Record<ArticleCategory, string> = {
  security: "Security",
  network: "Network",
};

export type Article = {
  slug: string;
  category: ArticleCategory;
  title: string;
  description: string;
  date: string;
  /** 内容を最後に確認・更新した日（ISO yyyy-mm-dd）。未指定なら date を使用。JSON-LD の dateModified にも使う */
  updated?: string;
  readingMinutes: number;
  relatedTools?: string[];
  affiliate?: boolean;
};

type ArticleSeo = {
  title: string;
  description: string;
};

const articleSeo: Record<string, ArticleSeo> = {
  "rakuten-securities-data-breach-2026": {
    title:
      "楽天証券の情報漏えい、原因はSQLインジェクション - WAF迂回とマスキングなしの本番データ（2026年11月）",
    description:
      "楽天証券の情報漏えい（個人情報約441万件・ログインID等約1,198万口座）の原因を、2026年12月4日の第3報をもとに技術的に解説します。ステージング環境にあった外部業者提供のAPIへSQLインジェクションで不正なプログラムが埋め込まれ、WAFを経由しないアクセスの遮断設定が漏れており、そこにマスキングしていない本番データが置かれていました。攻撃開始から20日間気づかれなかった時系列、SQLiがコード実行に発展する条件、WAF迂回の仕組み、「1639万件」報道の読み方、利用者の確認手順、エンジニア向けの自己点検コマンドまでまとめます。12月11日の第4報で示された1人2,000円のお詫びの対象と再発防止策、別事案のKARTE経由の漏えいとの違いも追記しています。",
  },
  "ovhcloud-cli-supply-chain-2026": {
    title:
      "OVHcloud CLI 改ざん事件 - checksums.txt も差し替えられ、ピン留めハッシュが見つけた（2026年10月）",
    description:
      "2026年10月19日、ovhcloud-cli v0.11.0〜v0.15.0 のリリースバイナリが94分間だけ差し替えられ、約250件がダウンロードされました。公式の checksums.txt も同時に差し替えられていたため照合は一致してしまいますが、自分のリポジトリにSHA-256をピン留めしていた利用者のCIが不一致を検知しました。同じハッシュ検証が、期待値の置き場所で有効にも無効にもなった事例です。起点は約1年前にインストールされた悪性VS Code拡張（GlassWorm）で、C2の解決にSolana RPCが使われていました。MD5・IP・envchecker フォルダなどのIoCと、失効の優先順序をまとめます。",
  },
  "litellm-supply-chain-2026": {
    title:
      "LiteLLM 1.107.0 汚染事件の全容 - 攻撃チェーンとIoC、import不要で動く仕組み（2026年10月）",
    description:
      "2026年10月21日、LiteLLM 1.107.0 が PyPI の7つのwheelと Docker イメージ（latest タグを含む）で汚染されました。根本原因は5月27日に公開リポジトリへコミットされ、削除はされたが失効されなかった管理キーです。マルウェアは cook.pth と sitecustomize.py を使うため import 不要でPython起動時に実行されます。ブラウザ保存パスワード最大3,000件、SSH/GPG鍵、IMDS経由のクラウド認証情報、Claude Code・Cursor・Copilot などAI開発ツールの認証情報を含む16カテゴリを収集し、1時間ごとに外部コードを実行するローダーも仕込まれていました。公式ポストモーテムの分単位タイムライン、完全なSHA-256とIoC、確認手順をまとめます。",
  },
  "qdir-desktopok-supply-chain": {
    title:
      "Q-Dir・DesktopOK 改ざん事件 - 公式サイトとアップデート経由でPython RAT感染（2026年11月）",
    description:
      "SoftwareOK の公式サイトで配布されていた Q-Dir（12.83/12.84/12.85）と DesktopOK（12.82/12.85）のインストーラが改ざんされ、Python製RATが配布されていました。悪性インストーラは内部の正規署名済み実行ファイルを起動して偽装するため、ソフトは普通に動きます。新規ダウンロードだけでなくアップデート経由でも感染し、アンインストールしてもRATは残ります。AhnLab ASEC の解析をもとに、感染チェーン、設置先 C:\ProgramData\Microsoft\DeviceSync\b2、スケジュールタスク \UPnp\MicrosoftEdge_dcntel、C2、1,206個のセキュリティ製品判定リストを整理し、自分のPCをPowerShellで10分で確認する手順までまとめます。",
  },
  "supply-chain-2026-provenance": {
    title:
      "サプライチェーン攻撃 2026年後半 - npm provenance が有効でも防げなかった理由",
    description:
      "2026年8月4日、keyv・flat-cache・file-entry-cache を起点に444〜868パッケージ・月間20億インストール超が汚染されました。注目すべきは規模ではなく、汚染版すべてが GitHub Actions の署名した有効な provenance 付きで公開されていたことです。攻撃者はメンテナのGitHubアカウントを乗っ取り、正規のリリースワークフローを動かしました。provenance が証明するのは出所であって意図ではありません。10月のBlack October（SubQuery・Tensorlake・OVHcloud CLI・LiteLLM）に共通する「正規チャネルの武器化」、AIエージェント設定ファイル（.claude/settings.json・.vscode/tasks.json）への永続化、Ethereumスマートコントラクトを使うC2、そして自分のlockfileで該当を確認する手順までまとめます。",
  },
  "php-vulnerabilities-2026": {
    title:
      "PHPの重大脆弱性 2026年10月・11月 - php2shell と Critical 7件、自社が該当するかの判定",
    description:
      "2026年秋のPHPの2つの波を整理します。10月21日の php2shell（CVE-2026-109618 / CVE-2026-109619）は認証不要のRCEで、CISAが10月26日にKEVへ追加し修正期限3日とフォレンジック調査を課しました。EPSSは0.99999で全CVE中の最上位です。一方11月19日の一斉リリース（8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0）はCritical 7件ですが、PHP自身が非デフォルト構成でのみ影響すると説明しており、EPSSも0.866〜0.086と10倍の開きがあります。CVSSはどちらも9.2で同じです。バージョン確認の手順、ディストリのバックポートで番号が当てにならない問題、PHP 8.2が2026年12月31日でサポート終了する点までまとめます。",
  },
  "outsourcing-data-breach": {
    title:
      "委託先の情報漏洩 - 監督義務（法25条）と再委託、統計が示す「攻撃比率5倍」の実態",
    description:
      "個人情報保護委員会の令和7年度年次報告を集計すると、民間事業者の漏えい等報告13,345件のうち1,292件（9.7%）が委託先で発生しています。注目すべきは原因の違いで、不正アクセス由来の割合は自社4.8%に対し委託先25.4%と約5倍。自治体ではさらに極端で、委託先427件のうち196件（45.9%）が不正アクセスでした。法25条の監督義務3要素（選定・契約・取扱状況の把握）、個人情報保護法とマイナンバー法で結論が変わる再委託の許諾、インシデント時の通知を24時間以内で契約すべき理由、チェックシートの限界までまとめます。",
  },
  "data-breach-causes": {
    title:
      "情報漏洩の原因と対策 - 年間17,139件の報告統計が示す「攻撃対策だけでは減らない」理由",
    description:
      "個人情報保護委員会の令和7年度年次報告によると、民間事業者からの漏えい等報告は年間17,139件（1日あたり約47件）。うち誤交付6,443件・誤送付3,467件で約74%が人的ミスです。情報漏洩の原因を人的ミス型・攻撃型・委託先型の3タイプに整理し、それぞれに効く対策と効かない対策、報告対象となる4類型、委託先の監督義務（法25条）、2026年10月に個人情報保護委員会が出した大規模漏えい事案の注意喚起、そして3タイプすべてに同時に効く唯一の施策までまとめます。",
  },
  "vulnerability-prioritization": {
    title:
      "脆弱性の優先順位の付け方 - CVSS・EPSS・KEV・SSVC を実データで使い分ける",
    description:
      "CVSSスコアの高い順に直す運用が破綻する理由を、実データで説明します。2026年11月30日時点でEPSSがスコアを付けているCVEは414,463件、CISA KEV収録は1,810件（0.44%）。CVSS v4.0の4つのメトリックグループとCVSS-B/BT/BE/BTEの表記法、EPSS v5の「次の30日で悪用される確率」の読み方と閾値の目安、KEV収録の3条件とBOD 26-04への置き換え、SSVC決定木で点数ではなく行動を出す方法を整理し、最後に本サイト自身のnpm audit 19件を4指標で実際に採点します。",
  },
  "proxy-vs-reverse-proxy": {
    title:
      "プロキシとリバースプロキシの違い - 誰の代理かで理解する仕組みと実務のハマりどころ",
    description:
      "フォワードプロキシとリバースプロキシの違いを、RFC 9110 の中間装置の定義（proxy / gateway / tunnel）から整理します。HTTPS を中継する CONNECT の仕組み、本番サイトのレスポンスヘッダーで確認するリバースプロキシの痕跡、実際に検証した X-Forwarded-For の偽装（1.2.3.4, 127.0.0.1 が残る）、502と504の切り分け、TLS終端によるリダイレクトループ、共有キャッシュの事故、リクエストスマグリングまで実務目線でまとめます。",
  },
  "spf-dkim-dmarc": {
    title:
      "SPF・DKIM・DMARC の違いと設定方法 - なりすましメールを止める仕組みを図解",
    description:
      "メール認証の3つの仕組みSPF・DKIM・DMARCを、それぞれ何を検証しているのかという観点から整理します。DMARCが成立する条件（SPFまたはDKIMの認証に加えてアライメントが必要）、p=none / quarantine / reject の使い分けと安全な移行手順、Gmailの送信者ガイドライン（1日5,000通以上の追加要件・迷惑メール率0.3%未満）、転送やSaaS送信で認証が壊れる典型パターンまで実務目線でまとめます。",
  },
  "comptia-security-plus-guide": {
    title:
      "CompTIA Security+ 完全ガイド - SY0-701とV8（SY0-801）どちらを受けるか、日本語受験と学習ロードマップ",
    description:
      "2026年11月17日にV8（SY0-801）が提供開始され、CompTIAはV8を推奨バージョンとしています。ただしV8ページの対応言語は現時点で英語のみで、日本語を含む翻訳版のSY0-701は2027年8月13日まで提供されます（英語版は2027年6月11日）。日本語で受けるならどちらを選ぶべきかの判断材料を整理したうえで、最大90問90分・750点合格というスコア形式、5つの出題ドメインとその比率、支援士やCISSPとの難易度比較、3年ごとの更新（50 CEU）、平日30分から回せる学習ロードマップをまとめます。",
  },
  "personal-data-breach-report": {
    title:
      "個人情報漏えいの報告義務 - 期限は「72時間」ではない。速報・確報と本人通知の実務",
    description:
      "個人データが漏えいしたときの個人情報保護委員会への報告義務を、施行規則7条の報告対象事態4類型、速報（速やかに＝概ね3〜5日以内）と確報（30日以内・不正目的は60日以内）の期限、確報で必要な9つの報告事項、本人通知の要否、委託先が委託元へ通知した場合の免除規定まで実務目線で整理します。GDPRの72時間ルールとの混同にも注意点をまとめました。",
  },
  "ipa-10-major-threats-2026": {
    title:
      "情報セキュリティ10大脅威 2026（IPA）- 全順位と、自社の優先順位への翻訳",
    description:
      "IPAが2026年1月29日に公開した「情報セキュリティ10大脅威 2026」の組織向け10位・個人向け10項目を、前年からの順位変動とあわせて整理します。3位に初選出された「AIの利用をめぐるサイバーリスク」の中身、各脅威が国内で実際にどう起きたかの事例マッピング、順位を自社の優先順位に翻訳する考え方、明日から着手できるチェックリストまで日本語でまとめます。",
  },
  "japan-security-incidents": {
    title:
      "日本の主要セキュリティインシデント事例まとめ（2020-2026）- 共通する侵入経路と2026年の変化",
    description:
      "KADOKAWA・アサヒ・名古屋港・三菱電機・LINEヤフー・富士通・京王グループ・楽天証券など、2020〜2026年の国内主要セキュリティインシデント14件を一覧で俯瞰し、VPN未更新・委託先経由・弱い認証といった共通の侵入経路と失敗パターンを整理します。さらに2026年9月以降に相次いだ事案では侵入口が公開API・モバイルアプリ・BIツールへ移り、AI搭載のペネトレーションテストツールが攻撃に悪用されていることを、JPCERT/CCの注意喚起（2026年10月8日公開）をもとに解説。2026年の公表件数は10月末までに288件（前年の3倍以上）で、11月には楽天証券がステージング環境のAPIへのSQLインジェクションで約441万件の個人情報を漏えいしました。日本企業が確認すべきチェックリストもAPI時代に対応させました。",
  },
  "jwt-security-issues": {
    title: "JWT の脆弱性とセキュリティ問題 - alg=none・署名検証・弱い秘密鍵の対策",
    description:
      "JWTの代表的な脆弱性を日本語で解説。alg=none、アルゴリズム混同、署名検証漏れ、弱い秘密鍵、payloadの過信など、開発者が実装時に確認すべき対策を整理します。",
  },
  "password-strength": {
    title: "パスワード強度の考え方 - 実測で比べた総当たり時間と漏えい件数",
    description:
      "パスワードの強さをエントロピーで計算し、MD5・SHA-256・bcrypt・Argon2id などの計算速度を実測して総当たり時間を比較。P@ssw0rd が漏えいリストで642万回見つかった照会結果、パスフレーズの辞書サイズの影響、NIST SP 800-63B-4 の要件も解説します。",
  },
  xss: {
    title: "XSS の仕組みと対策 - Reflected・Stored・DOM XSS の防ぎ方",
    description:
      "XSSの種類、攻撃例、出力エスケープ、CSP、DOM操作の注意点を日本語で解説。Webアプリ開発で必要なクロスサイトスクリプティング対策を整理します。",
  },
  csrf: {
    title: "CSRF の仕組みと対策 - SameSite Cookie・CSRFトークン・Origin検証",
    description:
      "CSRF攻撃の流れと防ぎ方を解説。SameSite Cookie、CSRFトークン、Origin/Referer検証、API設計時の注意点を実装者向けに整理します。",
  },
  "sql-injection": {
    title:
      "SQLインジェクションとは - 攻撃例3種と対策、やってはいけない「対策」",
    description:
      "SQLインジェクションを、認証回避・UNIONベース・Blindの3つの攻撃例を実際のクエリで追いながら解説します。プレースホルダがなぜ効くのかを「構文を先に確定させる」という観点から説明し、シングルクォートのエスケープやキーワードのブラックリストが対策にならない理由、ORMを使っていても残る穴も整理。2026年10月のJPCERT/CC注意喚起でMetabaseのSQLi（CVE-2026-72898）が国内の侵入口として挙がっているとおり、今も現役の脆弱性です。",
  },
  "owasp-top-10": {
    title: "OWASP Top 10:2025 入門 - 2021年版からの変更点と10項目を日本語で解説",
    description:
      "最新の OWASP Top 10:2025 を日本語で解説します。2021年版からの変更は新設2・統合1で、ソフトウェアサプライチェーン（A03）と例外的な状況の不適切な処理（A10）が新設され、SSRF はアクセス制御（A01）に統合されました。設定ミスは5位から2位へ上昇し、インジェクションは3位から5位に。対応表と各項目の典型例・対策の要点、2021年版のチェックリストを見直すポイントをまとめます。",
  },
  "mfa-totp-fido2": {
    title: "MFA・TOTP・FIDO2・Passkey の違い - 多要素認証の選び方",
    description:
      "MFA、TOTP、FIDO2、Passkeyの違いを比較し、フィッシング耐性・復旧手段・選び方を整理します。TOTPの計算コードをRFC 6238のテストベクタ18件で検証した結果、30秒の区切りでコードが変わる様子、回数制限がないと6桁が1日で約92%の確率で破られる計算も載せています。",
  },
  "password-hashing": {
    title: "パスワードハッシュの選び方 - bcrypt・scrypt・Argon2・salt の基本",
    description:
      "パスワード保存で必要なハッシュ化、salt、pepper、bcrypt、scrypt、Argon2の違いを解説。平文保存を避けるための実装判断を整理します。",
  },
  "cors-same-origin": {
    title: "CORS と Same-Origin Policy の違い - プリフライトと安全な設定",
    description:
      "ブラウザのSame-Origin Policy、CORS、プリフライト、credentials、Access-Control-Allow-Originの危険な設定例を日本語で解説します。",
  },
  "session-vs-jwt": {
    title: "セッション認証とJWT認証の違い - Cookie・失効・保存場所の比較",
    description:
      "セッション認証とJWT認証を比較。Cookie保存、トークン失効、リフレッシュトークン、サーバー管理、用途別の選び方を開発者向けに解説します。",
  },
  "public-key-crypto": {
    title: "公開鍵暗号の基本 - RSA・ECDSA・Ed25519・署名・鍵交換を解説",
    description:
      "公開鍵暗号の仕組み、RSA・ECDSA・Ed25519、鍵交換、電子署名、証明書の役割を整理します。4方式の鍵と署名の大きさ・速度の実測、secutils.jpの証明書チェーン、実際の接続で耐量子のハイブリッド鍵交換（X25519MLKEM768）が使われていた確認結果も載せています。",
  },
  "oauth-oidc": {
    title: "OAuth 2.0 と OpenID Connect 入門 - 認可・認証・PKCE の違い",
    description:
      "OAuth 2.0とOpenID Connectの違い、Authorization Code Flow + PKCE、id_tokenとaccess_tokenの役割を実装者向けに解説します。RFC 9700（2025年）に基づくフローの扱いと、GoogleとMicrosoftのディスカバリー文書・JWKSを実際に取得して分かった実装上の注意点（非推奨フローの残存、issuerのテンプレート、鍵のローテーション）も載せています。",
  },
  "http-security-headers": {
    title: "HTTPセキュリティヘッダー詳解 - CSP・HSTS・X-Frame-Options の設定",
    description:
      "CSP、HSTS、X-Frame-Options、Permissions-Policy、Referrer-Policyなど主要ヘッダーを解説し、securityheaders.comでA評価のsecutils.jpの本番ヘッダーを実測で分解します。A+にならない理由、HSTSのpreloadが宣言だけで未登録だった件、許可リストが長いCSPの弱点など、採点に出ない課題も公開します。",
  },
  "secure-randomness": {
    title: "安全な乱数の基本 - CSPRNG・Math.random・modulo bias の違い",
    description:
      "暗号学的に安全な乱数（CSPRNG）とMath.randomの違い、Debian OpenSSLやAndroidのBitcoinウォレットなど実際の事故を解説します。62文字から1文字選ぶ処理を1,000万回実測し、byte % 62で先頭8文字が約25%多く出る偏りと、rejection samplingで偏りが消える様子、偏りが強さに与える本当の影響まで数字で示します。",
  },
  "cidr-notation": {
    title: "CIDR記法の読み方 - /24・サブネットマスク・ホスト数の計算",
    description:
      "CIDR記法、/24の意味、サブネットマスク、ネットワークアドレス、ブロードキャスト、ホスト数の計算方法を初心者向けに解説します。",
  },
  "tcp-vs-udp": {
    title: "TCP と UDP の違い - 信頼性・速度・用途別の使い分け",
    description:
      "TCPとUDPの違いを、信頼性・再送・順序保証・用途から比較します。同じDNS問い合わせをUDPとTCPで30回ずつ送った実測（UDP約6ms・TCP約12ms）で接続コストを数字で確かめ、curlで見るHTTPSの往復、Alt-SvcでのHTTP/3対応の確認方法まで解説します。",
  },
  "dns-basics": {
    title: "DNSの仕組み - 名前解決の流れ・レコード種別・キャッシュを解説",
    description:
      "DNSの名前解決の流れを、secutils.jp をルート→.jp→権威サーバーの順に実際に引いた結果でたどります。A/AAAA/CNAME/MX/TXT/CAAレコードの実例、TTLが15秒ごとに減るキャッシュの観察、否定応答のキャッシュ（RFC 2308）、DNSSECのADフラグの確認方法まで解説します。",
  },
  "https-tls": {
    title: "HTTPS と TLS の仕組み - 証明書・暗号化・ハンドシェイクを解説",
    description:
      "HTTPSとTLSの仕組み、TLSハンドシェイク、証明書チェーン、暗号化、HSTS、MITM対策を開発者向けに日本語で整理します。",
  },
  "osi-tcpip-model": {
    title: "OSI参照モデルとTCP/IPモデル - 7階層・4階層・プロトコルの違い",
    description:
      "OSI参照モデルとTCP/IPモデルの違い、L1からL7の役割、カプセル化、代表プロトコル、障害切り分けへの使い方を解説します。",
  },
  "port-numbers": {
    title: "ポート番号とは - よく使う番号の一覧と仕組み（80・443・22・3389）",
    description:
      "ポート番号の役割を、well-known / registered / dynamic の3区分から整理します。HTTP 80・HTTPS 443・SSH 22・RDP 3389 など実務で出てくる番号の一覧、なぜ1024番未満が特別扱いなのか、ポートスキャンで見られているものまで解説します。Windowsで実際に割り当てられる一時ポート（49152〜65535）や、1つの接続をサーバー側とクライアント側の両方から見た実測も載せています。番号から用途を引く用途には、ブラウザ内で動くポート番号リファレンスも用意しています。",
  },
  "nat-port-forwarding": {
    title: "NAT とポートフォワーディングの仕組み - NAPT・UPnP・CGNAT を解説",
    description:
      "NAT、NAPT、ポートフォワーディング、UPnP、CGNAT、IPv6との関係を初心者向けに整理。家庭用ルーターで何が起きるかを解説します。",
  },
  "icmp-ping-traceroute": {
    title: "ICMP・ping・traceroute の基本 - 疎通確認と経路調査の読み方",
    description:
      "ICMP、ping、tracerouteの仕組みと結果の読み方を、実際のpingとtracertの出力で解説します。* * *の意味、pingのTTLとtracerouteで経路の長さが食い違う理由（行きと帰りの経路の違い）、DFフラグ付きpingで経路のMTU（1492バイト）を測る実験と、ICMPを全部遮断するとPMTUブラックホールになる理由まで扱います。",
  },
  "mac-arp": {
    title: "MACアドレスとARPの仕組み - L2通信・ARP Request・ARP spoofing",
    description:
      "MACアドレス、ARP Request/Reply、L2通信、ARPテーブル、ARP spoofing、IPv6のNDPとの違いを初心者向けに整理します。",
  },
  "http-versions": {
    title: "HTTP/1.1・HTTP/2・HTTP/3 の違い - 多重化・QUIC・通信性能を比較",
    description:
      "HTTP/1.1、HTTP/2、HTTP/3の違いを比較。Keep-Alive、多重化、Head-of-Line Blocking、QUIC、TLSとの関係を解説します。",
  },
  "vpn-basics": {
    title: "VPNの仕組み - IPsec・OpenVPN・WireGuard・プライバシーの基本",
    description:
      "VPNの仕組み、IPsec・OpenVPN・WireGuard、リモートアクセス、プライバシー面の誤解を解説します。HTTPSでも接続先のサイト名（SNI）は平文で見えることと主要サイトのECH対応状況の実測、WireGuardのMTUがPPPoE回線で収まるかの計算、VPN機器がランサムウェアの侵入経路の55%を占めた警察庁の統計も載せています。",
  },
  "ipv4-vs-ipv6": {
    title: "IPv4 と IPv6 の違い - アドレス表記・NAT・SLAAC・NDPを比較",
    description:
      "IPv4とIPv6の違いを、アドレス長・表記・NAT・SLAAC・NDP・デュアルスタックから解説します。Google・GitHub・Yahoo! JAPAN・Vercelなど主要サイトのAAAAレコードの有無と、IPv6が有効でもリンクローカルしかなくインターネットにはIPv4で出ていたPCの実測も載せています。",
  },
  "firewall-basics": {
    title: "ファイアウォールの基本 - ステートフル・WAF・セキュリティグループ",
    description:
      "ファイアウォールの種類（ステートレス・ステートフル・L7/WAF）とクラウドのセキュリティグループを解説します。Windowsの既定（受信拒否・送信許可、ただし有効な受信ルールの大半は許可の例外）、REJECTとDROPで応答が9msとタイムアウトに分かれる実測、静的サイトに攻撃っぽいリクエストを送った結果からWAFの役割を考えます。",
  },
  "dhcp-basics": {
    title: "DHCP の仕組み - Discover・Offer・Request・Ack とIP自動割り当て",
    description:
      "DHCPの仕組み、DORA、IPアドレスの自動割り当て、リース、DHCPリレー、トラブルシュートの観点を初心者向けに解説します。",
  },
  clickjacking: {
    title: "クリックジャッキング対策 - X-Frame-OptionsとCSPを8通り試した結果",
    description:
      "X-Frame-Options と CSP frame-ancestors を8通りに変えて Chrome で iframe 埋め込みを実測。ALLOW-FROM は無視される、食い違うと CSP が優先、フレームバスティングは今の Chrome では動かない。主要20サイトのヘッダー実測と DoubleClickjacking の対策も解説します。",
  },
  ssrf: {
    title: "SSRF 詳解 - クラウドIMDS狙いとCapital One事件・IMDSv2の防御",
    description:
      "SSRF（Server-Side Request Forgery）の仕組み、クラウドメタデータサービス（IMDS 169.254.169.254）を狙う攻撃、Capital One事件の解説、許可リスト方式とIMDSv2による防御を日本語で整理します。",
  },
  "path-traversal": {
    title: "パストラバーサル詳解 - ../攻撃・URLエンコード回避・正規化後の許可リスト",
    description:
      "パストラバーサル攻撃の仕組み、../ や %2e%2e%2f によるディレクトリ脱出、Null Byte挿入、ZipSlip、防御策としての正規化後の許可リスト・抽象化APIを日本語で解説します。",
  },
  "support-scam": {
    title: "サポート詐欺（偽警告詐欺）の手口と対処法 - 偽セキュリティ警告・遠隔操作・電話詐欺",
    description:
      "ブラウザに突然表示される偽のウイルス警告や、Microsoftをかたる電話で遠隔操作ソフトをインストールさせる「サポート詐欺」の手口を日本語で解説。IPA・警察庁の被害統計、画面が閉じられない時の具体的対処、AnyDesk/Quick Assistを使った詐取の流れ、スマートフォン版の新手口、遠隔操作を許してしまった後の対応を整理します。",
  },
  "mcp-security": {
    title: "MCP（Model Context Protocol）のセキュリティ - Tool Poisoning・Rug Pull・実例と対策",
    description:
      "AIエージェントの標準プロトコルMCPのセキュリティを日本語で体系解説。ツール説明文に悪意の指示を仕込むTool Poisoning、承認後に定義を差し替えるRug Pull（MCPoison/CVE-2025-54136）、偽MCPサーバのサプライチェーン攻撃、過剰権限トークン、MCP Inspector RCE（CVE-2025-49596）など2025〜26年の実インシデントと、最小権限・人間による承認・ゲートウェイ検証・サーバ検証といった防御策を整理します。",
  },
  clickfix: {
    title: "ClickFix攻撃とは - 偽CAPTCHAで「自分で感染させる」手口とFileFix亜種・対策",
    description:
      "2025〜26年に急増したソーシャルエンジニアリング攻撃 ClickFix を日本語で解説。偽CAPTCHA・偽エラーで利用者にWin+R／PowerShellへコマンドを貼り付け実行させ、LummaやStealCなどのインフォスティーラーを「自分で感染させる」手口、Run無効化を回避するFileFix亜種、700サイト改ざん（Ghost CMS・CVE-2026-26980）などの実例、利用者教育・GPO/Intune・ASR・PowerShellロギングによる多層防御を整理します。",
  },
  "ai-browser-prompt-injection": {
    title: "AIブラウザの危険性 - Comet/Atlasを乗っ取る間接プロンプトインジェクション",
    description:
      "Perplexity CometやChatGPT AtlasなどのAIブラウザ（エージェントブラウザ）を狙う間接プロンプトインジェクションを日本語で解説。Webページに隠した指示でAIを操り、ログイン中のGmailや1Passwordを横断悪用してOTP・認証情報を窃取するBraveのPoC、Zenityのゼロクリック乗っ取り（PleaseFix/CometJacking）、Same-Origin Policy/CORSが無力化される理由、Braveが示す入力分離・出力検証・操作ゲート・モード分離などの対策を整理します。",
  },
  "infostealer-session-hijacking": {
    title:
      "インフォスティーラーとセッションCookie窃取 - pass-the-cookieと、盗まれたかを確認する手順",
    description:
      "インフォスティーラーがMFAを「突破」ではなく「迂回」する仕組みと、盗まれたかどうかを自分で確認する手順をまとめます。2026年時点では検知の前提が2つ崩れており、地理的に一致するプロキシのせいで impossible travel が出ず、App-Bound Encryption 以降はスティーラーが端末で復号しなくなったため端末側の痕跡も減りました。Microsoft Entra ID の Anomalous token 検知と非対話型サインインの読み方（機密クライアントのIPが当てにならない点を含む）、Googleアカウントでのセッション確認、そして「パスワード変更より先にセッション失効」という順序、DBSC・FIDO2・短命セッションによる防御まで整理します。手元のChromeでApp-Bound EncryptionとDBSCの状態を確かめた結果も載せています。",
  },
  quishing: {
    title: "Quishing（QRコードフィッシング）とは - 急増する手口と回避テクニック・対策",
    description:
      "2026年Q1に四半期で146%増と最速で伸びるメール攻撃 Quishing（QRコードフィッシング）を日本語で解説。URLをQR画像に隠してメールフィルタを回避し、利用者を管理外のスマホへ誘導する仕組み、ロゴ埋め込み・ASCIIアートQR・PDF添付・分割QRなどの検知回避、AitMによるセッション窃取とMFA回避、北朝鮮Kimsukyの標的型事例、Passkey/FIDO2・画像対応メールセキュリティ・利用者教育による多層防御を整理します。",
  },
  "lolbins-living-off-the-land": {
    title: "LOLBins・環境寄生型攻撃（Living off the Land）とは - 正規ツール悪用の手口と検知",
    description:
      "PowerShell・certutil・mshta・rundll32・MSBuildなどWindows標準の正規ツールを悪用するLOLBins／環境寄生型（Living off the Land, LOTL）攻撃を日本語で解説。検出の79%がマルウェアを伴わない実態、MITRE ATT&CK技法との対応、Flax TyphoonやTA505など実際のキャンペーン、複数バイナリのチェイン、BYOVDによるEDR無効化、プロセス系譜・Sysmon・アプリ制御（WDAC/AppLocker）・ASR・PowerShellロギングによる検知と防御を整理します。",
  },
  "device-code-phishing": {
    title:
      "デバイスコードフィッシングとは - 手口と、Entra IDで利用実態を棚卸しする手順",
    description:
      "正規のOAuthデバイスコードフローを悪用してMicrosoft Entra ID／Microsoft 365アカウントを乗っ取る手口を解説し、自社の利用実態を確認する手順まで扱います。被害者本人がMFAを完了してしまうためMFAが効かない仕組み、Storm-2372によるデバイス登録とPRT奪取、条件付きアクセスの「認証フロー」条件での遮断とデバイス登録サービスの除外設定。あわせて、Microsoft 管理ポリシー「Block device code flow」がレポート専用で自動作成され放置すると30日以上経過後に自動有効化されること、サインインログの保持が最長30日しかないこと、デバイスコード認証に特化したリスク検知は存在しないことを、公式ドキュメントに基づいて整理します。",
  },
  "supply-chain-attacks": {
    title: "ソフトウェアサプライチェーン攻撃2026 - npm/PyPIの6類型と防御（タイポスクワッティング〜自己増殖ワーム）",
    description:
      "npm/PyPIを狙うソフトウェアサプライチェーン攻撃を6類型（タイポスクワッティング・依存関係混同・slopsquatting・メンテナ乗っ取り・悪意あるインストールスクリプト・自己増殖ワーム）で体系整理。Mini Shai-Hulud（170超パッケージ）やTrapDoor、AIが幻覚した存在しないパッケージ名の悪用、累計120万超の悪性パッケージという実態と、lockfile・--ignore-scripts・Trusted Publishing・リポジトリファイアウォール・SBOM・環境分離による防御を日本語で解説します。",
  },
  "mitre-attack": {
    title: "MITRE ATT&CK入門 - 戦術・技術・手順とID体系、実務での使い方をわかりやすく",
    description:
      "攻撃者の実際の振る舞いを体系化した知識ベース MITRE ATT&CK を日本語で入門解説。Tactics（戦術）/Techniques（技術）/Procedures（手順）の3層構造、TxxxxなどのID体系、14のEnterprise戦術、Groups/Software/Campaigns/Mitigations、v18のDetection Strategies刷新やv19（2026年4月）でのDefense Evasion分割、検知エンジニアリング・脅威インテリジェンス・カバレッジ可視化（Navigator）といった実務での使い方、Cyber Kill Chainとの違いを整理します。",
  },
  "ransomware-2026": {
    title: "ランサムウェア2026の最新動向 - 暗号化なし恐喝・RaaS・初期アクセスブローカーと対策",
    description:
      "2026年のランサムウェアの実態を実務者向けに解説。インシデントの約35%が暗号化を伴わない「データ窃取のみの恐喝」へ移行した理由、RaaS（サービス型）と初期アクセスブローカー（IAB）による分業エコシステム、Qilin・Cl0p・Akiraなど主要グループの動き、Oracle EBSの大量悪用やBYOVDによるEDR無効化、二重〜四重恐喝の進化、攻撃ライフサイクル（初期アクセス→横展開→持ち出し→影響）の各段で効く防御を整理します。",
  },
  "prompt-injection": {
    title: "プロンプトインジェクション総論 - 直接/間接の違い・Lethal Trifecta・実例と対策",
    description:
      "OWASP LLM Top 10の第1位 プロンプトインジェクション（LLM01）を日本語で体系解説。LLMが「指示」と「データ」を区別できないという根本原因、直接（ジェイルブレイク）と間接（外部コンテンツ由来、2026年は55%超）の違い、EchoLeak（CVE-2025-32711）やMCP経由のゼロクリックRCE・KYC文書からのPII漏えいといった実例、危険な組み合わせ「Lethal Trifecta」、Spotlighting・ガードレール・CaMeL・最小権限・人間による承認といった多層防御とその限界を整理します。",
  },
  "security-certification-guide": {
    title: "セキュリティ資格 比較・一覧 - 情報処理安全確保支援士・CISSP・CompTIA Security+の選び方",
    description:
      "セキュリティ資格を比較して自分に合ったものを選ぶためのガイドです。情報処理安全確保支援士・CISSP・CompTIA Security+・CEH・OSCP・AWS Security Specialtyなど主要資格の難易度・費用・取得条件・キャリアへの影響を日本語でまとめます。",
  },
  "sc-exam-guide": {
    title: "情報処理安全確保支援士 勉強方法・合格率・おすすめ参考書【独学対策】",
    description:
      "情報処理安全確保支援士（登録セキスペ）の勉強方法を独学向けに解説。合格率約20%の難易度、午前I・午前II・午後の試験形式、スケジュールの立て方、おすすめ参考書・学習サイト、午後の記述対策まで実務目線でまとめます。",
  },
  "cissp-guide": {
    title:
      "CISSP難易度・合格率・勉強時間 - 日本語試験はCATに統一、2027年4月から新要綱",
    description:
      "CISSPの難易度、合格率、必要な実務経験、勉強時間の目安を解説します。まず訂正から。日本語試験は「250問・6時間の線形形式」という情報がネット上に大量に残っていますが、ISC2公式の試験要綱は現在「すべての試験でCATを使用する」と明記しており、日本語も英語と同じ100〜150問・3時間・700点合格です。さらに2027年4月15日から新しい試験要綱に切り替わり、ドメイン1が改称のうえ16%→13.6%に下がるなど比率が変わります。8ドメインの内容、支援士・CompTIA Security+との難易度比較、Associate of ISC2の活用法まで整理します。",
  },
  "zero-trust-security": {
    title: "ゼロトラストとは？わかりやすく解説 - 従来型セキュリティとの違い・導入製品・実践手順",
    description:
      "「信頼しない、常に確認する（Never Trust, Always Verify）」を原則とするゼロトラストセキュリティを初心者向けにわかりやすく解説。なぜ境界型防御では不十分なのか、NIST SP 800-207の7原則、SASEとの違い、Zscaler・Microsoft Entra ID・Chrome Enterprise Premiumなど代表的な製品、導入ステップを整理します。手元のWindows PCで、ネットワークの種類で切り替わるファイアウォールや全インターフェースで待ち受けるサービスなど「境界型」の名残を実測した結果も載せています。",
  },
  "incident-response-guide": {
    title: "セキュリティインシデント対応手順 - 初動から報告書作成まで【CSIRTフロー・テンプレート】",
    description:
      "セキュリティインシデント発生時の対応手順をNIST SP 800-61に沿って解説（2025年4月のRev.3改訂とCSF 2.0の6機能との対応も整理）。検知・トリアージ・証拠保全・封じ込め・根絶・復旧・再発防止の各フェーズでやることを実務目線で整理し、ランサムウェア対応の特殊な注意点、報告書のテンプレート、CSIRT構築の考え方まで日本語でまとめます。",
  },
};

export const articles: Article[] = [
  {
    slug: "rakuten-securities-data-breach-2026",
    category: "security",
    title: "楽天証券の情報漏えい - SQLインジェクションとWAF迂回、本番データの3つの不備",
    description:
      "入口はステージング環境の外部API。WAFは入っていたのに迂回でき、そこにはマスキングしていない本番の顧客データがありました。第3報・第4報の一次情報から、20日間気づかれなかった時系列、SQLiが「プログラムの埋め込み」まで行く条件、2,000円のお詫びの対象と再発防止策、利用者とエンジニアの確認手順を解説します。",
    date: "2026-12-05",
    updated: "2026-12-25",
    readingMinutes: 25,
    relatedTools: [],
  },
  {
    slug: "ovhcloud-cli-supply-chain-2026",
    category: "security",
    title: "OVHcloud CLI 改ざん事件 - 公式チェックサムも差し替えられていた",
    description:
      "94分だけ差し替えられたリリースバイナリ。公式の checksums.txt も同時に書き換えられていたので照合は一致します。それでも見つかったのは、ある利用者が自分のCIにSHA-256をピン留めしていたからでした。期待値をどこに置くかで結果が変わります。IoCと失効の優先順序つき。",
    date: "2026-12-03",
    readingMinutes: 18,
    relatedTools: ["sri-hash", "hash-generator"],
  },
  {
    slug: "litellm-supply-chain-2026",
    category: "security",
    title: "LiteLLM 1.107.0 汚染事件の全容 - 攻撃チェーンとIoC",
    description:
      "公開リポジトリに消し忘れた鍵1本から、組織オーナーのトークン・3人のメンテナ権限・リリースパイプラインが順に落ちました。マルウェアは import 不要でPython起動時に動きます。公式ポストモーテムの分単位タイムライン、完全なIoC、確認手順をまとめます。",
    date: "2026-12-03",
    readingMinutes: 21,
    relatedTools: ["hash-generator", "json-formatter"],
  },
  {
    slug: "qdir-desktopok-supply-chain",
    category: "security",
    title: "Q-Dir・DesktopOK 改ざん事件 - 公式サイトからRATが配られた",
    description:
      "公式サイトのインストーラが改ざんされ、Python製RATが配布されました。ソフトは普通に動くので気づけません。しかも更新経由でも感染し、アンインストールでは消えません。感染チェーンとIoC、PowerShellで自分のPCを確認する手順をまとめます。",
    date: "2026-12-02",
    readingMinutes: 16,
    relatedTools: ["hash-generator", "sri-hash"],
  },
  {
    slug: "supply-chain-2026-provenance",
    category: "security",
    title: "サプライチェーン攻撃2026後半 - 署名も来歴も「有効」なまま汚染された",
    description:
      "月間20億インストール超が汚染された2026年8月の波は、GitHub Actions が署名した有効な provenance 付きで配送されました。攻撃は「偽物を混ぜる」から「本物の経路を乗っ取る」へ移っています。provenance が証明しないもの、AIエージェント設定への永続化、そして自分のlockfileで該当を確認した実際の手順を載せます。",
    date: "2026-12-02",
    readingMinutes: 19,
    relatedTools: ["sri-hash", "hash-generator", "diff-viewer"],
  },
  {
    slug: "php-vulnerabilities-2026",
    category: "security",
    title: "PHPの重大脆弱性 2026年10月・11月 - php2shell と Critical 7件",
    description:
      "CVSSはどちらも9.2。しかし10月のphp2shellはEPSS 0.99999でKEV収録・修正期限3日、11月のCritical 7件はKEV未収録でEPSSに10倍の開きがあります。同じ「Critical」でも緊急度がまったく違う理由と、自社が該当するかの判定手順をまとめます。",
    date: "2026-12-02",
    readingMinutes: 17,
    relatedTools: ["security-headers", "http-status"],
  },
  {
    slug: "outsourcing-data-breach",
    category: "security",
    title: "委託先の情報漏洩 - 監督義務と再委託、「攻撃比率5倍」の実態",
    description:
      "漏えい等報告13,345件のうち1,292件（9.7%）は委託先で発生しています。しかも不正アクセス由来の割合は自社4.8%に対し委託先25.4%と約5倍。委託先の漏洩は性質が違います。法25条の監督義務3要素、再委託の許諾が個人情報保護法とマイナンバー法で変わる点、通知を24時間以内で契約すべき理由まで整理します。",
    date: "2026-12-02",
    updated: "2026-12-13",
    readingMinutes: 18,
    relatedTools: ["security-headers", "hash-generator"],
  },
  {
    slug: "data-breach-causes",
    category: "security",
    title: "情報漏洩はなぜ起きるのか - 統計が示す本当の原因と、効く対策",
    description:
      "日本の漏えい等報告は年間17,139件、1日あたり約47件。しかもその約74%は誤交付と誤送付＝人的ミスです。原因を人的ミス型・攻撃型・委託先型の3タイプに分け、タイプごとに効く対策と効かない対策を整理し、最後に3タイプすべてに同時に効く唯一の施策を示します。",
    date: "2026-12-01",
    readingMinutes: 16,
    relatedTools: ["exif-viewer", "password-generator", "security-headers"],
  },
  {
    slug: "vulnerability-prioritization",
    category: "security",
    updated: "2026-12-02",
    title: "脆弱性の優先順位の付け方 - CVSS・EPSS・KEV・SSVC の使い分け",
    description:
      "「CVSS 9.0 から順に直す」が破綻する理由を実データで示します。4つの指標が別のものを測っていること、掛け合わせてはいけない理由、そしてSSVC決定木で点数ではなく行動を出す手順を整理し、最後に本サイト自身のnpm audit 19件を4指標で採点します。最も危険だったのは最もデータの少ない1件で、しかも最終的に19件は1手で0件になりました。",
    date: "2026-12-01",
    readingMinutes: 20,
    relatedTools: ["json-formatter", "diff-viewer", "security-headers"],
  },
  {
    slug: "proxy-vs-reverse-proxy",
    category: "network",
    title: "プロキシとリバースプロキシの違い - 「誰の代理か」で理解する",
    description:
      "置く人も守る対象も逆になる2つのプロキシを、RFCの定義で整理します。CONNECTでHTTPSが中継される仕組み、実際のサイトのヘッダーに残るリバースプロキシの痕跡、手元で検証したX-Forwarded-Forの偽装、502/504の切り分けやリダイレクトループなど実務でハマる点まで扱います。",
    date: "2026-08-30",
    readingMinutes: 17,
    relatedTools: ["security-headers", "http-status", "ip-converter"],
  },
  {
    slug: "spf-dkim-dmarc",
    category: "network",
    title: "SPF・DKIM・DMARC の違いと設定方法 - なりすましメールを止める仕組み",
    description:
      "3つの仕組みが何を検証しているのかを整理し、DMARCが成立する条件（アライメント）、p=none から reject への安全な移行手順、Gmailの送信者ガイドライン、転送やSaaS送信で認証が壊れる典型パターンまでまとめます。",
    date: "2026-08-29",
    readingMinutes: 17,
    relatedTools: ["url-parser", "hash-generator"],
  },
  {
    slug: "comptia-security-plus-guide",
    category: "security",
    title: "CompTIA Security+ 完全ガイド - SY0-701とV8、日本語ならどちらを受けるか",
    description:
      "2026年11月17日にV8（SY0-801）が登場しました。ただし対応言語は現時点で英語のみで、日本語版のSY0-701は2027年8月13日まで使えます。どちらを選ぶかの判断材料に加え、試験形式・5つの出題ドメイン・支援士やCISSPとの難易度比較・平日30分から回せる学習ロードマップを整理します。",
    date: "2026-08-29",
    updated: "2026-12-13",
    readingMinutes: 11,
    relatedTools: ["password-generator", "security-headers", "cidr-calculator"],
  },
  {
    slug: "personal-data-breach-report",
    category: "security",
    title: "個人情報が漏えいしたときの報告義務 - 速報・確報と本人通知の実務",
    description:
      "個人データの漏えいで個人情報保護委員会への報告が必要になるのはどんな場合か、速報・確報の期限、確報で書く9項目、本人通知の要否、委託先の免除規定を整理します。「暗号化していれば報告不要か」の2要件、人数が確定できないときの数え方、報告しなかった場合の罰則の構造まで、よくある「72時間以内」という誤解とあわせて扱います。",
    date: "2026-08-28",
    updated: "2026-12-13",
    readingMinutes: 18,
    relatedTools: ["hash-generator", "exif-viewer"],
  },
  {
    slug: "ipa-10-major-threats-2026",
    category: "security",
    title: "情報セキュリティ10大脅威 2026 - IPAの順位を自社の優先順位に翻訳する",
    description:
      "IPAの「情報セキュリティ10大脅威 2026」を、順位の丸写しではなく実務の優先順位に落とし込むために読み解きます。前年からの変動、初選出された3位「AIの利用をめぐるサイバーリスク」の中身、各脅威に対応する国内事例、着手順の決め方まで整理します。",
    date: "2026-08-28",
    readingMinutes: 18,
    relatedTools: ["security-headers", "password-generator"],
  },
  {
    slug: "japan-security-incidents",
    category: "security",
    title: "日本国内の主要セキュリティインシデント事例（2020–2026）",
    description:
      "国内の主要なセキュリティインシデント14件を一覧で俯瞰し、VPN未更新・委託先/グループ経由・弱い認証という繰り返し現れる侵入経路と失敗パターンを抽出します。さらに2026年に入って侵入口が公開API・モバイルアプリ・BIツールへ移った変化を、JPCERT/CCの注意喚起と楽天証券の事案（2026年11月）をもとに追加しました。",
    date: "2026-06-13",
    updated: "2026-12-25",
    readingMinutes: 27,
    relatedTools: [],
  },
  {
    slug: "jwt-security-issues",
    category: "security",
    title: "JWT のよくあるセキュリティ問題",
    description:
      "alg=none、アルゴリズム混同、弱い秘密鍵、payloadの過信など、JWTで起きがちな事故を実務目線で整理します。JWT Decoderで実際に確認できる検証用サンプルトークン付き。",
    date: "2026-05-02",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["jwt-decoder", "hmac"],
  },
  {
    slug: "password-strength",
    category: "security",
    title: "パスワード強度はどう決まるか - 計算速度と漏えい件数を実測",
    description:
      "強さは「試す回数」で決まります。保存方式ごとのハッシュの計算速度を手元で測ると、bcrypt は SHA-256 の約3万分の1。記号入りの Password1! は漏えいリストで58万回見つかりました。長さとランダムさが効く理由を、実測と NIST の最新ガイドラインから確かめます。",
    date: "2026-05-02",
    updated: "2026-12-26",
    readingMinutes: 11,
    relatedTools: ["password-generator"],
  },
  {
    slug: "xss",
    category: "security",
    title: "XSS の基本と防ぎ方",
    description:
      "Reflected / Stored / DOM XSS の違い、出力エスケープ、CSP、危険な実装パターンを整理します。",
    date: "2026-05-08",
    updated: "2026-12-13",
    readingMinutes: 15,
    relatedTools: ["html-entity"],
  },
  {
    slug: "csrf",
    category: "security",
    title: "CSRF の仕組みと対策",
    description:
      "SameSite Cookie、CSRFトークン、Origin検証を中心に、ログイン済みユーザーを狙う攻撃を理解します。",
    date: "2026-05-08",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["cookie-parser"],
  },
  {
    slug: "sql-injection",
    category: "security",
    title: "SQLインジェクションとは - 攻撃例と、やってはいけない対策",
    description:
      "認証回避・UNION・Blind の3パターンを実際のクエリで追い、プレースホルダがなぜ効くのかを構文解析の順序から説明します。エスケープやブラックリストが対策にならない理由、ORMでも残る穴、そして2026年のJPCERT/CC注意喚起でSQLiが現役の侵入口として挙がっている事実まで扱います。",
    date: "2026-05-08",
    updated: "2026-12-02",
    readingMinutes: 12,
    relatedTools: [],
  },
  {
    slug: "owasp-top-10",
    category: "security",
    title: "OWASP Top 10:2025 入門",
    description:
      "最新の2025年版に対応。サプライチェーン（A03）と例外処理（A10）の新設、SSRF の A01 への統合、設定ミスの2位への上昇まで、2021年版との対応表と10項目の要点を実装者の観点で読み解きます。",
    date: "2026-05-08",
    updated: "2026-12-05",
    readingMinutes: 16,
    relatedTools: [],
  },
  {
    slug: "mfa-totp-fido2",
    category: "security",
    title: "MFA、TOTP、FIDO2、Passkey の違い",
    description:
      "多要素認証の方式ごとの強み、フィッシング耐性、復旧手段を比較して選び方を整理します。",
    date: "2026-05-08",
    updated: "2026-12-13",
    readingMinutes: 13,
    relatedTools: ["totp"],
  },
  {
    slug: "password-hashing",
    category: "security",
    title: "パスワードハッシュの選び方",
    description:
      "平文保存が危険な理由、salt、pepper、bcrypt / scrypt / Argon2 の位置づけを説明します。",
    date: "2026-05-08",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["bcrypt", "hash-generator"],
  },
  {
    slug: "cors-same-origin",
    category: "security",
    title: "CORS と Same-Origin Policy",
    description:
      "ブラウザの同一オリジン制約、プリフライト、credentials、危険なCORS設定を整理します。",
    date: "2026-05-08",
    updated: "2026-08-22",
    readingMinutes: 9,
    relatedTools: [],
  },
  {
    slug: "session-vs-jwt",
    category: "security",
    title: "セッション認証とJWT認証の違い",
    description:
      "保存場所、失効、リフレッシュトークン、用途別の選び方を比較します。",
    date: "2026-05-08",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["jwt-decoder", "cookie-parser"],
  },
  {
    slug: "public-key-crypto",
    category: "security",
    title: "公開鍵暗号の基本",
    description:
      "RSA、ECDSA、Ed25519、鍵交換、署名、証明書の役割を開発者向けに整理します。",
    date: "2026-05-08",
    updated: "2026-12-12",
    readingMinutes: 13,
    relatedTools: ["hmac"],
  },
  {
    slug: "oauth-oidc",
    category: "security",
    title: "OAuth 2.0 と OpenID Connect 入門",
    description:
      "認可と認証の違い、Authorization Code + PKCE、id_token と access_token の役割を説明します。",
    date: "2026-05-08",
    updated: "2026-12-12",
    readingMinutes: 12,
    relatedTools: ["jwt-decoder"],
  },
  {
    slug: "http-security-headers",
    category: "security",
    title: "HTTPセキュリティヘッダー詳解",
    description:
      "CSP、HSTS、X-Frame-Options、Permissions-Policy など、ブラウザ防御に効くヘッダーを整理します。",
    date: "2026-05-08",
    updated: "2026-12-12",
    readingMinutes: 13,
    relatedTools: ["security-headers", "http-status"],
  },
  {
    slug: "secure-randomness",
    category: "security",
    title: "安全な乱数の基本",
    description:
      "CSPRNG と Math.random の違い、modulo bias、rejection sampling を実装者視点で説明します。",
    date: "2026-05-08",
    updated: "2026-12-12",
    readingMinutes: 10,
    relatedTools: ["password-generator", "uuid-generator"],
  },
  {
    slug: "cidr-notation",
    category: "network",
    title: "CIDR記法の読み方と仕組み",
    description:
      "/24 の意味、サブネットマスク、ホスト数、/31 の扱いなどをネットワーク初学者向けに解説します。",
    date: "2026-05-02",
    updated: "2026-08-22",
    readingMinutes: 6,
    relatedTools: ["cidr-calculator"],
  },
  {
    slug: "tcp-vs-udp",
    category: "network",
    title: "TCP と UDP の違い",
    description:
      "同じDNS問い合わせをUDPとTCPで送り比べた実測で、接続コストの違いと用途別の選び方を説明します。",
    date: "2026-05-02",
    updated: "2026-12-12",
    readingMinutes: 10,
    relatedTools: [],
  },
  {
    slug: "dns-basics",
    category: "network",
    title: "DNSの仕組みと名前解決の流れ",
    description:
      "このサイト secutils.jp を実際に名前解決して、委任・レコード種別・TTLとキャッシュの動きを実測で確かめます。",
    date: "2026-05-02",
    updated: "2026-12-12",
    readingMinutes: 12,
    relatedTools: [],
  },
  {
    slug: "https-tls",
    category: "network",
    title: "HTTPS と TLS の仕組み",
    description:
      "TLSハンドシェイク、証明書チェーン、HSTS、MITM対策など、HTTPSの基本を整理します。",
    date: "2026-05-02",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["hmac"],
  },
  {
    slug: "osi-tcpip-model",
    category: "network",
    title: "OSI参照モデルとTCP/IPモデル",
    description:
      "L1からL7までの役割、カプセル化、代表プロトコル、障害切り分けへの使い方を説明します。",
    date: "2026-05-02",
    updated: "2026-08-22",
    readingMinutes: 7,
    relatedTools: [],
  },
  {
    slug: "port-numbers",
    category: "network",
    title: "ポート番号とは - よく使う番号の一覧と仕組み",
    description:
      "well-known / registered / dynamic の3区分と、80・443・22・3389 など実務で出てくる番号を整理します。番号から用途を引くだけなら、ブラウザ内で動くポート番号リファレンスも使えます。",
    date: "2026-05-02",
    updated: "2026-12-12",
    readingMinutes: 10,
    relatedTools: ["port-reference"],
  },
  {
    slug: "nat-port-forwarding",
    category: "network",
    title: "NAT とポートフォワーディング",
    description:
      "家庭用ルーターで何が起きているか、NAPT、UPnP、CGNAT、IPv6との関係を説明します。",
    date: "2026-05-02",
    updated: "2026-08-22",
    readingMinutes: 7,
    relatedTools: ["cidr-calculator"],
  },
  {
    slug: "icmp-ping-traceroute",
    category: "network",
    title: "ICMP / ping / traceroute の基本",
    description:
      "実際のpingとtracertの出力で、TTL・経路・パケットロスの読み方と、pingで経路のMTUを測る方法を説明します。",
    date: "2026-05-02",
    updated: "2026-12-12",
    readingMinutes: 10,
    relatedTools: [],
  },
  {
    slug: "mac-arp",
    category: "network",
    title: "MACアドレスとARPの仕組み",
    description:
      "L2でパケットが届く仕組み、ARP Request/Reply、ARP spoofing、IPv6のNDPとの違いを整理します。",
    date: "2026-05-03",
    updated: "2026-08-22",
    readingMinutes: 7,
    relatedTools: [],
  },
  {
    slug: "http-versions",
    category: "network",
    title: "HTTP/1.1、HTTP/2、HTTP/3 の違い",
    description:
      "Keep-Alive、多重化、Head-of-Line Blocking、QUICなど、Web通信の進化を比較します。",
    date: "2026-05-03",
    updated: "2026-08-22",
    readingMinutes: 8,
    relatedTools: ["http-status"],
  },
  {
    slug: "vpn-basics",
    category: "network",
    title: "VPNの仕組み",
    description:
      "IPsec、OpenVPN、WireGuard、リモートアクセス、プライバシー面の誤解を、SNI・ECH・MTUの実測を交えて整理します。",
    date: "2026-05-03",
    updated: "2026-12-12",
    readingMinutes: 11,
    relatedTools: [],
  },
  {
    slug: "ipv4-vs-ipv6",
    category: "network",
    title: "IPv4 と IPv6 の違い",
    description:
      "アドレス長、表記、SLAAC、NDP、デュアルスタック、NAT不要という設計思想を解説します。",
    date: "2026-05-03",
    updated: "2026-12-12",
    readingMinutes: 10,
    relatedTools: ["cidr-calculator"],
  },
  {
    slug: "firewall-basics",
    category: "network",
    title: "ファイアウォールの基本",
    description:
      "ステートレス、ステートフル、L7、WAF、クラウドのセキュリティグループまで、手元のPCとこのサイトでの実測を交えて整理します。",
    date: "2026-05-03",
    updated: "2026-12-12",
    readingMinutes: 11,
    relatedTools: [],
  },
  {
    slug: "dhcp-basics",
    category: "network",
    title: "DHCP の仕組み",
    description:
      "Discover / Offer / Request / Ack の流れ、リース、DHCPリレー、トラブルシュートを説明します。",
    date: "2026-05-03",
    updated: "2026-08-22",
    readingMinutes: 7,
    relatedTools: [],
  },
  {
    slug: "clickjacking",
    category: "security",
    title: "クリックジャッキング対策 - 8通りのヘッダーで埋め込みを試した結果",
    description:
      "X-Frame-Options と CSP frame-ancestors の付け方を8通りに変え、Chrome で実際に iframe へ埋め込みを試しました。ALLOW-FROM は無視されて何も守らない、2つが食い違うと CSP が勝つ、フレームバスティングは今の Chrome では動かない。主要20サイトの実測と、frame-ancestors で防げない DoubleClickjacking の対策もまとめます。",
    date: "2026-05-27",
    updated: "2026-12-26",
    readingMinutes: 12,
    relatedTools: ["security-headers", "cookie-parser"],
  },
  {
    slug: "ssrf",
    category: "security",
    title: "SSRF 詳解 - クラウドメタデータ狙いとCapital One事件・IMDSv2",
    description:
      "SSRFの仕組みと典型攻撃、AWS IMDS (169.254.169.254) を狙うクラウドAPI悪用、Capital One 1億件流出事件、許可リスト方式・IMDSv2・SSRFガード設計を日本語で解説します。",
    date: "2026-05-27",
    updated: "2026-08-22",
    readingMinutes: 11,
    relatedTools: ["cidr-calculator"],
  },
  {
    slug: "path-traversal",
    category: "security",
    title: "パストラバーサル詳解 - ../攻撃・URLエンコード回避・防御の基本",
    description:
      "パストラバーサル（ディレクトリトラバーサル）の仕組み、../ や URLエンコードを使った検査回避、Null Byte挿入、ZipSlip、防御策としての正規化後の許可リスト・抽象化APIを解説します。",
    date: "2026-05-27",
    updated: "2026-08-22",
    readingMinutes: 10,
    relatedTools: ["url-encoder"],
  },
  {
    slug: "support-scam",
    category: "security",
    title: "サポート詐欺（偽警告詐欺）の手口と対処法 - 偽セキュリティ警告・遠隔操作・電話詐欺",
    description:
      "ブラウザに突然表示される偽のウイルス警告や、Microsoftをかたる電話で遠隔操作ソフトをインストールさせる「サポート詐欺」の手口。IPA・警察庁の被害統計、画面が閉じられない時の具体的対処、AnyDesk/Quick Assistを使った詐取の流れ、遠隔操作を許してしまった後の対応を日本語で解説します。",
    date: "2026-05-31",
    updated: "2026-08-22",
    readingMinutes: 10,
    relatedTools: [],
  },
  {
    slug: "mcp-security",
    category: "security",
    title: "MCPのセキュリティ - Tool Poisoning・Rug Pull・サプライチェーンの実例と対策",
    description:
      "AIエージェントの標準プロトコルMCPの攻撃面を体系整理。ツール説明文に指示を仕込むTool Poisoning、承認後に定義を差し替えるRug Pull（CVE-2025-54136）、偽MCPサーバのサプライチェーン、過剰権限トークン、MCP Inspector RCEなど2025〜26年の実例と、最小権限・人間による承認・サーバ検証の防御を日本語で解説します。",
    date: "2026-05-30",
    updated: "2026-12-02",
    readingMinutes: 15,
    relatedTools: [],
  },
  {
    slug: "clickfix",
    category: "security",
    title: "ClickFix攻撃とは - 手口と、感染したかを確認する手順",
    description:
      "偽CAPTCHA・偽エラーでWin+RやPowerShellにコマンドを貼り付け実行させる手口を解説し、「やってしまったかも」を確認する手順まで載せます。Win+R版はRunMRUに痕跡が残りますが、2026年10月以降に主流となったWin+X版は残りません。亜種ごとに見るべき場所が違います。手元のPCで試すと、検知パターンに一致したのは正規ツールのインストール手順で、ポリシーなしでもiexを含むコマンドは自動でログに残っていました。",
    date: "2026-05-30",
    updated: "2026-12-12",
    readingMinutes: 18,
    relatedTools: [],
  },
  {
    slug: "ai-browser-prompt-injection",
    category: "security",
    title: "AIブラウザの危険性 - Comet/Atlasを乗っ取る間接プロンプトインジェクション",
    description:
      "Perplexity CometやChatGPT AtlasなどのAIブラウザを狙う間接プロンプトインジェクションを解説。Webページに隠した指示でAIを操り、ログイン中のGmailや1Passwordを横断悪用してOTPを盗むBraveのPoC、Zenityのゼロクリック乗っ取り、Same-Origin Policyが無力化される理由、入力分離・操作ゲート・モード分離による対策を日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 12,
    relatedTools: [],
  },
  {
    slug: "infostealer-session-hijacking",
    category: "security",
    title: "インフォスティーラーとセッションCookie窃取 - MFAを回避するpass-the-cookie",
    description:
      "情報窃取マルウェアがMFAを突破ではなく迂回する仕組みと、盗まれたかどうかを確認する手順をまとめます。impossible travel は地理的に一致するプロキシで出なくなり、App-Bound Encryption 以降は端末側の復号痕跡も減りました。Entra ID の Anomalous token と非対話型サインインの読み方、Googleアカウントのセッション確認、そして「パスワード変更より先にセッション失効」という順序まで扱います。",
    date: "2026-05-30",
    updated: "2026-12-12",
    readingMinutes: 20,
    relatedTools: ["cookie-parser"],
  },
  {
    slug: "quishing",
    category: "security",
    title: "Quishing（QRコードフィッシング）とは - 急増する手口と回避テク・対策",
    description:
      "2026年Q1に四半期で146%増と最速で伸びるQuishing（QRコードフィッシング）を解説。URLをQR画像に隠してメールフィルタを回避し利用者を管理外スマホへ誘導する仕組み、ASCIIアートQRやPDF添付などの検知回避、AitMによるセッション窃取とMFA回避、北朝鮮Kimsukyの事例、Passkey・画像対応メールセキュリティ・教育による多層防御を日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 11,
    relatedTools: ["qr-code"],
  },
  {
    slug: "lolbins-living-off-the-land",
    category: "security",
    title: "LOLBins・環境寄生型攻撃（Living off the Land）とは - 正規ツール悪用の手口と検知",
    description:
      "PowerShell・certutil・mshta・rundll32・MSBuildなどWindows標準ツールを悪用するLOLBins／環境寄生型（LOTL）攻撃を解説。検出の79%がマルウェア無しという実態、MITRE ATT&CK技法との対応、Flax TyphoonやTA505の実例、複数バイナリのチェイン、BYOVDによるEDR無効化、プロセス系譜・Sysmon・アプリ制御・ASR・PowerShellロギングによる検知と防御を日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 11,
    relatedTools: [],
  },
  {
    slug: "device-code-phishing",
    category: "security",
    title: "デバイスコードフィッシングとは - 手口と、利用実態を棚卸しする手順",
    description:
      "正規のOAuthデバイスコードフローを悪用してEntra ID／M365を乗っ取る手口と、自社の利用実態を確認する手順をまとめます。Microsoft 管理ポリシー「Block device code flow」はレポート専用で自動作成され、放置すると30日以上経過後に自動で有効化されます。サインインログの保持は最長30日しかない点、専用のリスク検知は存在しない点も扱います。",
    date: "2026-05-30",
    updated: "2026-12-04",
    readingMinutes: 15,
    relatedTools: [],
  },
  {
    slug: "supply-chain-attacks",
    category: "security",
    title: "ソフトウェアサプライチェーン攻撃 - npm/PyPIの6類型と防御",
    description:
      "npm/PyPIを狙うサプライチェーン攻撃を6類型（タイポスクワッティング・依存関係混同・slopsquatting・メンテナ乗っ取り・悪意あるインストールスクリプト・自己増殖ワーム）で体系整理。AIが幻覚した存在しないパッケージ名の悪用や累計120万超の悪性パッケージの実態、2026年後半に月間20億インストール超へ波及した大規模ワームとBlack Octoberの事案、そしてlockfile・SBOM・環境分離による防御を解説します。Trusted Publishing と provenance が2026年8月に突破された点にも注記を入れています。",
    date: "2026-05-30",
    updated: "2026-12-02",
    readingMinutes: 15,
    relatedTools: [],
  },
  {
    slug: "mitre-attack",
    category: "security",
    title: "MITRE ATT&CK入門 - 戦術・技術・手順とID体系、実務での使い方",
    description:
      "攻撃者の実際の振る舞いを体系化した知識ベース MITRE ATT&CK を入門解説。Tactics/Techniques/Proceduresの3層構造、TxxxxのID体系、14のEnterprise戦術、Groups/Software/Campaigns、v18のDetection Strategies刷新やv19（2026年4月）の変更、検知エンジニアリング・脅威インテリジェンス・カバレッジ可視化での使い方、Cyber Kill Chainとの違いを日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 11,
    relatedTools: [],
  },
  {
    slug: "ransomware-2026",
    category: "security",
    title: "ランサムウェア2026の最新動向 - 暗号化なし恐喝・RaaS・初期アクセスブローカー",
    description:
      "2026年のランサムウェアの実態を実務者向けに解説。約35%が暗号化を伴わない「データ窃取のみの恐喝」へ移行した理由、RaaSと初期アクセスブローカー（IAB）の分業、Qilin・Cl0p・Akiraの動き、Oracle EBS大量悪用やBYOVDによるEDR無効化、二重〜四重恐喝の進化、攻撃ライフサイクル各段で効く防御を日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 12,
    relatedTools: [],
  },
  {
    slug: "prompt-injection",
    category: "security",
    title: "プロンプトインジェクション総論 - 直接/間接の違い・Lethal Trifecta・実例と対策",
    description:
      "OWASP LLM Top 10第1位のプロンプトインジェクション（LLM01）を体系解説。LLMが指示とデータを区別できない根本原因、直接（ジェイルブレイク）と間接（外部コンテンツ由来・2026年は55%超）の違い、EchoLeak（CVE-2025-32711）やMCP経由のゼロクリックRCEなどの実例、危険な組み合わせLethal Trifecta、Spotlighting・ガードレール・CaMeL・最小権限・人間による承認といった多層防御とその限界を日本語で整理します。",
    date: "2026-05-30",
    updated: "2026-08-22",
    readingMinutes: 12,
    relatedTools: [],
  },
  {
    slug: "security-certification-guide",
    category: "security",
    title: "セキュリティ資格 比較・一覧 - 自分に合った資格の選び方",
    description:
      "情報処理安全確保支援士・CISSP・CompTIA Security+・CEH・OSCP・AWS Security Specialtyなど主要セキュリティ資格を難易度・費用・実務経験要件・キャリアへの影響で比較します。",
    date: "2026-06-01",
    updated: "2026-12-13",
    readingMinutes: 10,
    relatedTools: [],
  },
  {
    slug: "sc-exam-guide",
    category: "security",
    title: "情報処理安全確保支援士 勉強方法・合格率・おすすめ参考書",
    description:
      "情報処理安全確保支援士（登録セキスペ）の難易度・合格率・試験形式・独学スケジュール・おすすめ参考書・午後対策を実務目線で解説します。",
    date: "2026-06-01",
    updated: "2026-12-12",
    readingMinutes: 15,
    relatedTools: [],
  },
  {
    slug: "cissp-guide",
    category: "security",
    title: "CISSP難易度・合格率・勉強時間をわかりやすく解説",
    description:
      "CISSPの難易度、必要な実務経験、勉強時間、支援士との比較を解説します。日本語試験は「250問・6時間の線形形式」という情報が広く残っていますが、現在は全言語がCAT（100〜150問・3時間）に統一されています。2027年4月15日からの新試験要綱と、ドメイン比率の変更もまとめました。",
    date: "2026-06-01",
    updated: "2026-12-13",
    readingMinutes: 11,
    relatedTools: [],
  },
  {
    slug: "zero-trust-security",
    category: "security",
    title: "ゼロトラストとは？わかりやすく解説 - 導入製品と実践手順",
    description:
      "Never Trust, Always Verify を原則とするゼロトラストセキュリティを初心者向けに解説。従来型との違い、NIST SP 800-207、代表製品、導入ステップをまとめます。",
    date: "2026-06-01",
    updated: "2026-12-12",
    readingMinutes: 15,
    relatedTools: [],
  },
  {
    slug: "incident-response-guide",
    category: "security",
    title: "セキュリティインシデント対応手順 - 初動から報告書作成まで",
    description:
      "NIST SP 800-61 に沿った検知・証拠保全・封じ込め・根絶・復旧・再発防止の各フェーズ、2025年のRev.3改訂で変わった点、ランサムウェア対応の注意点、報告書テンプレートを実務目線で整理します。",
    date: "2026-06-01",
    updated: "2026-12-13",
    readingMinutes: 14,
    relatedTools: [],
  },
];

export function getArticle(
  category: ArticleCategory,
  slug: string,
): Article | undefined {
  return articles.find((article) => article.category === category && article.slug === slug);
}

export function getArticleSeoTitle(article: Article): string {
  return articleSeo[article.slug]?.title ?? article.title;
}

export function getArticleSeoDescription(article: Article): string {
  return articleSeo[article.slug]?.description ?? article.description;
}

/* ------------------------------------------------------------------ *
 * noindex 管理（AdSense「有用性の低いコンテンツ」対策）
 * この集合に入れた記事は検索インデックスから外し（index:false, follow:true）、
 * sitemap・RSS・/learn ハブ・関連記事・コマンドパレットにも出さない。
 * 記事ページ自体は残るので、直リンクや比較記事からのリンクでは引き続き読める。
 * 再 index したくなったら、その slug をこの集合から外すだけでよい。
 * ------------------------------------------------------------------ */
// 2026-12-12: アフィリエイト記事をすべて非公開にしたため、いまは空。
// （2026-09-12 に noindex 化していた重複アフィリエイト記事は、ページごと非公開にした）
export const noindexArticleSlugs = new Set<string>([]);

export function isArticleNoindexed(slug: string): boolean {
  return noindexArticleSlugs.has(slug);
}

/** 検索 index する記事（noindex を除く）。一覧・sitemap・RSS など公開面に出す記事の単一真実源。 */
export const indexedArticles = articles.filter(
  (a) => !noindexArticleSlugs.has(a.slug),
);

/** サイト全体の記事数表示に使う件数。 */
export const indexedArticleCount = indexedArticles.length;

export function getArticleMetadata(article: Article): Metadata {
  const path = `/learn/${article.category}/${article.slug}`;
  const title = getArticleSeoTitle(article);
  const description = getArticleSeoDescription(article);
  const imagePath = `${path}/opengraph-image`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: isArticleNoindexed(article.slug)
      ? { index: false, follow: true }
      : undefined,
    openGraph: {
      type: "article",
      title: `${title} | secutils`,
      description,
      url: path,
      publishedTime: article.date,
      locale: "ja_JP",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | secutils`,
      description,
      images: [imagePath],
    },
  };
}

export function getRelatedArticles(toolSlug: string): Article[] {
  return indexedArticles.filter((article) => article.relatedTools?.includes(toolSlug));
}

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

/* ------------------------------------------------------------------ *
 * トピックタグ（カテゴリ横断のフィルタ）
 * security / network という大分類に加え、記事を主題で横串にする。
 * 記事側を 1 件ずつ編集せず、ここの slug 集合だけで管理する。
 * ------------------------------------------------------------------ */

export type TopicId = "auth" | "webdef" | "crypto" | "threat" | "ai" | "netbasics";

export const topicLabels: Record<TopicId, string> = {
  auth: "認証・認可",
  webdef: "Web防御",
  crypto: "暗号",
  threat: "脅威・CVE",
  ai: "AI・LLM",
  netbasics: "ネットワーク基礎",
};

export const orderedTopics: TopicId[] = [
  "webdef",
  "auth",
  "crypto",
  "threat",
  "ai",
  "netbasics",
];

const topicSlugs: Record<TopicId, string[]> = {
  auth: [
    "jwt-security-issues",
    "session-vs-jwt",
    "oauth-oidc",
    "mfa-totp-fido2",
    "password-hashing",
    "password-strength",
    "device-code-phishing",
  ],
  webdef: [
    "xss",
    "csrf",
    "sql-injection",
    "cors-same-origin",
    "clickjacking",
    "ssrf",
    "path-traversal",
    "http-security-headers",
    "owasp-top-10",
    "zero-trust-security",
  ],
  crypto: [
    "public-key-crypto",
    "password-hashing",
    "secure-randomness",
    "https-tls",
  ],
  threat: [
    "personal-data-breach-report",
    "ipa-10-major-threats-2026",
    "japan-security-incidents",
    "support-scam",
    "clickfix",
    "ai-browser-prompt-injection",
    "infostealer-session-hijacking",
    "quishing",
    "lolbins-living-off-the-land",
    "supply-chain-attacks",
    "mitre-attack",
    "ransomware-2026",
    "prompt-injection",
    "device-code-phishing",
    "incident-response-guide",
  ],
  ai: [
    "mcp-security",
    "ai-browser-prompt-injection",
    "prompt-injection",
  ],
  netbasics: [
    "proxy-vs-reverse-proxy",
    "cidr-notation",
    "tcp-vs-udp",
    "dns-basics",
    "spf-dkim-dmarc",
    "https-tls",
    "osi-tcpip-model",
    "port-numbers",
    "nat-port-forwarding",
    "icmp-ping-traceroute",
    "mac-arp",
    "http-versions",
    "vpn-basics",
    "ipv4-vs-ipv6",
    "firewall-basics",
    "dhcp-basics",
  ],
};

export function getArticleTopics(slug: string): TopicId[] {
  return orderedTopics.filter((topic) => topicSlugs[topic].includes(slug));
}

