/* ------------------------------------------------------------------ *
 * インシデント確認リファレンスの単一真実源。
 * /learn/incidents がこの配列をそのまま描画する。
 *
 * 新しいインシデント記事を書いたら、ここに1エントリ足すだけでハブに載る。
 * 「自分が該当するか」を最短で判定するための情報だけを置く方針。
 * 解説・背景は各記事へ。
 * ------------------------------------------------------------------ */

export type ExploitStatus = "exploited" | "none-reported" | "ongoing";

export const exploitStatusLabels: Record<ExploitStatus, string> = {
  exploited: "悪用を確認",
  "none-reported": "悪用の報告なし",
  ongoing: "継続中",
};

export type Incident = {
  /** 解説記事の slug（/learn/security/{slug}） */
  slug: string;
  /** 事案名（一覧の見出し） */
  name: string;
  /** 別名・通称（検索で使われる表記） */
  aka?: string;
  /** 公表・発生時期 */
  period: string;
  /** 何を使っていると関係するか */
  surface: string;
  /** 影響を受ける条件・バージョン */
  affected: string[];
  /** 汚染・露出していた期間（分かる場合） */
  window?: string;
  /** 実際の悪用が確認されているか */
  exploited: ExploitStatus;
  /** 1行で言う「まずこれを見る」 */
  firstCheck: string;
  /** コピーして実行できる確認コマンド */
  command?: { shell: "bash" | "powershell"; code: string };
  /** 記事に IoC（ハッシュ・IP・パス等）を載せているか */
  ioc: boolean;
  /** IoC の中身を一言で */
  iocSummary?: string;
  /** 対応版・修正版 */
  fixed?: string;
  /** 見落としやすい注意点 */
  caveat?: string;
};

export const incidents: Incident[] = [
  {
    slug: "rakuten-securities-data-breach-2026",
    name: "楽天証券 情報漏えい（STG環境へのSQLインジェクション）",
    aka: "楽天証券 不正アクセス / 第3報",
    period: "2026年10月27日〜11月16日（公表 11月17日）",
    surface: "楽天証券に口座を持つ人・口座開設を申し込んだ人（未開設・解約済みを含む）",
    affected: [
      "個人情報 約441万件（口座保有者 約322万口座＋口座未開設者 約119万件）",
      "部店・お客様コードとログインIDのみ 約1,198万口座",
      "パスワード・取引暗証番号の漏えいは確認されていない",
    ],
    window: "2026年11月11日、11月15日〜16日に持ち出し",
    exploited: "exploited",
    firstCheck:
      "ブックマークか公式アプリからログインし、お知らせ画面の個別通知を確認する。あわせてパスキーを設定する",
    ioc: false,
    fixed: "STG環境の全サーバを停止し攻撃元IPを遮断済み（11月16日）",
    caveat:
      "勤務先・出金先口座・資産の目安まで漏れているため、本人を知っているふりをする詐欺に注意。楽天証券のメールにURLは載っておらず、電話でログイン情報を聞くこともない。10月31日のNTTデータ委託先（デジタル証券プラットフォーム）の件は別事案。",
  },
  {
    slug: "php-vulnerabilities-2026",
    name: "php2shell（PHP の認証不要RCE）",
    aka: "CVE-2026-109618 / CVE-2026-109619",
    period: "2026年10月21日",
    surface: "PHP（Webリクエストを処理していれば原則すべて）",
    affected: [
      "8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 より前のすべて",
      "脆弱なコードは PHP 5.4.0（2012年）まで遡る",
    ],
    exploited: "exploited",
    firstCheck: "PHP のバージョンが修正版以上かを、CLI と Web の両方で確認する",
    command: {
      shell: "bash",
      code: `php -v
# Web 側（PHP-FPM / mod_php）は別のバージョンが動いていることがある。
# phpinfo() やサーバー管理画面でも必ず確認する`,
    },
    ioc: false,
    fixed: "8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 以上",
    caveat:
      "CISA が KEV に収録し、修正期限3日＋フォレンジック調査を課した区分。長く未適用だった場合はパッチだけでなく侵害調査も必要。ディストリのパッケージはバージョン番号を上げずに修正を取り込むため、番号だけで判断しない。",
  },
  {
    slug: "php-vulnerabilities-2026",
    name: "PHP 11月一斉リリース（Critical 7件）",
    aka: "CVE-2026-115560 ほか",
    period: "2026年11月19日",
    surface: "PHP（多くは非デフォルト構成でのみ該当）",
    affected: [
      "8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0 より前",
      "CVE-2026-129289: フロントエンドの持続的接続（fastcgi_keep_conn on 等）＋ php://input を読み切らない処理",
      "CVE-2026-115560: session.serialize_handler が php_binary / php_serialize かつコードが ini_set で php に切替",
    ],
    exploited: "none-reported",
    firstCheck: "修正版以上かを確認し、そのうえで該当条件に当てはまるかを見る",
    command: {
      shell: "bash",
      code: `php -v
php -i | grep -E "session.serialize_handler|session.upload_progress.enabled"`,
    },
    ioc: false,
    fixed: "8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0 以上",
    caveat:
      "PHP 自身が「Critical は非デフォルト構成や一般的でないセットアップでのみ影響する」と説明している。条件に該当しなければ通常の更新サイクルで足りる。なお PHP 8.2 は2026年12月31日でセキュリティサポート終了。",
  },
  {
    slug: "supply-chain-2026-provenance",
    name: "npm 大規模ワーム（keyv 起点）",
    aka: "Shai-Hulud / ChainDrop / Mini Shai-Hulud",
    period: "2026年8月4日",
    surface: "npm（ESLint 経由の間接依存で入っていることが多い）",
    affected: [
      "keyv 6.0.0",
      "flat-cache 6.1.24",
      "file-entry-cache 11.1.6",
      "ほか 444〜868 パッケージ・1,381 バージョン",
    ],
    exploited: "exploited",
    firstCheck:
      "lockfile を直接検索し、該当パッケージの導入版が 2026-08-04 公開のものでないかを確認する",
    command: {
      shell: "bash",
      code: `node -e "
const l=require('./package-lock.json');
for (const p of ['keyv','flat-cache','file-entry-cache','cacheable-request']) {
  const h=Object.entries(l.packages||{}).filter(([k])=>k.endsWith('node_modules/'+p));
  console.log(p+': '+(h.length?h.map(([k,o])=>o.version).join(', '):'なし'));
}"

# 投下ファイルと永続化先
find . -name "setup.mjs" -o -name "Math_Symbol.js"
ls -la .claude/settings.json .vscode/tasks.json 2>/dev/null`,
    },
    ioc: true,
    iocSummary:
      "preinstall で実行される setup.mjs / Math_Symbol.js、永続化先の .claude/settings.json と .vscode/tasks.json",
    caveat:
      "判定はバージョン番号ではなく npm レジストリの公開日で行う。汚染版はすべて GitHub Actions が署名した有効な provenance 付きで公開されたため、署名検証では弾けない。リポジトリを clone して開くだけで実行される永続化先があるので、npm install していなくても確認する。",
  },
  {
    slug: "ovhcloud-cli-supply-chain-2026",
    name: "OVHcloud CLI リリース成果物の差し替え",
    period: "2026年10月19日",
    surface: "ovhcloud-cli（GitHub リリースから入手した場合）",
    affected: ["v0.11.0 〜 v0.15.0（2026年10月19日に入手したものに限る）"],
    window: "94分（14:47〜16:21 UTC+2）・約250ダウンロード",
    exploited: "exploited",
    firstCheck: "バイナリの MD5 を公表値と照合し、envchecker- フォルダの有無を見る",
    command: {
      shell: "bash",
      code: `md5sum "$(which ovhcloud)"
# 悪性: 6f2f0862…(Darwin arm64) / 347e65eb…(Darwin x64)
#       01f57206…(Linux arm64) / 301bff0b…(Linux x64) / 6a3cf153…(Windows)

ls -ld /tmp/envchecker-* 2>/dev/null`,
    },
    ioc: true,
    iocSummary:
      "悪性バイナリの MD5 5件、送出先 45.32.148[.]174:443、Solana RPC エンドポイント、一時フォルダ envchecker-+9〜10桁",
    fixed: "v0.16.0（署名付きタグで再公開）",
    caveat:
      "公式の checksums.txt も同時に差し替えられていたため、リリースページのチェックサムとの照合では気づけない。発覚したのは、自分のリポジトリに SHA-256 をピン留めしていた利用者の CI。",
  },
  {
    slug: "litellm-supply-chain-2026",
    name: "LiteLLM 1.107.0 汚染",
    period: "2026年10月21日",
    surface: "PyPI の litellm / Docker イメージ（latest タグを含む）",
    affected: [
      "litellm==1.107.0（7つの wheel すべて）",
      "ghcr.io/berriai/litellm ほか（v1.107.0 / latest / main-latest / main-stable）",
    ],
    window: "PyPI 11:39〜13:23 UTC / Docker 11:46〜14:20 UTC",
    exploited: "none-reported",
    firstCheck: "site-packages に cook.pth / cook.py / 覚えのない sitecustomize.py がないか",
    command: {
      shell: "bash",
      code: `python -c "import site; print(site.getsitepackages())"
find / -name "cook.pth" -o -name "cook.py" 2>/dev/null
ls -la /tmp/.pc_once_* /tmp/remote_code_loader.lock 2>/dev/null

docker images --digests | grep -i litellm`,
    },
    ioc: true,
    iocSummary:
      "投下ファイルと wheel 全7種の SHA-256、GHCR イメージダイジェスト、窃取先 litellm[.]dev（正規は .ai）、攻撃者IP 4件",
    fixed: "1.106.4 / 1.106.3 / 1.106.2 / 1.106.1、バックポート 1.105.5 / 1.104.7 / 1.103.9",
    caveat:
      "マルウェアは .pth と sitecustomize.py を使うため import 不要で Python 起動時に動く。「入れたけどまだ使っていない」は安全の根拠にならない。1.107.0rc1 / rc2 はクリーン。",
  },
  {
    slug: "qdir-desktopok-supply-chain",
    name: "Q-Dir / DesktopOK 公式サイト改ざん",
    period: "2026年11月",
    surface: "Windows フリーソフト（SoftwareOK 配布）",
    affected: [
      "Q-Dir 12.83.0.0 / 12.84.0.0 / 12.85.0.0",
      "DesktopOK 12.82.0.0 / 12.85.0.0",
    ],
    exploited: "exploited",
    firstCheck: "RAT の設置先ディレクトリとスケジュールタスクの有無を見る",
    command: {
      shell: "powershell",
      code: `Test-Path "C:\\ProgramData\\Microsoft\\DeviceSync\\b2"
Test-Path "C:\\ProgramData\\DeviceSync\\b2"

Get-ScheduledTask | Where-Object { $_.TaskName -like "*MicrosoftEdge_dcntel*" }
Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" |
  Select-Object DeviceSyncUpdate_b2`,
    },
    ioc: true,
    iocSummary:
      "設置先 C:\\ProgramData\\Microsoft\\DeviceSync\\b2、タスク \\UPnp\\MicrosoftEdge_dcntel、レジストリ DeviceSyncUpdate_b2、C2 8.210.69[.]51:9876、SHA-256",
    caveat:
      "新規ダウンロードだけでなくアップデート経由でも感染する。アンインストールしても RAT は残る。指摘後に公開された 12.84 / 12.85 も汚染されていた。",
  },
  {
    slug: "device-code-phishing",
    name: "デバイスコードフィッシング",
    aka: "Storm-2372 / EvilTokens",
    period: "継続中",
    surface: "Microsoft Entra ID / Microsoft 365 を使っている組織",
    affected: ["デバイスコードフローを条件付きアクセスで遮断していないテナント"],
    exploited: "ongoing",
    firstCheck:
      "サインインログを認証プロトコル = Device code で絞り、利用実態を棚卸しする",
    command: {
      shell: "bash",
      code: `# Entra 管理センター → 監視とヘルス → サインイン ログ
#   フィルター: Authentication Protocol = Device code
#   正規利用がほぼ無いはずなら、出現すること自体が異常シグナル。
#
# ⚠️ 遡れるのは Free 7日 / P1・P2 30日まで。
# ⚠️ 更新後のセッションは現在の認証プロトコルに出ないことがある。
#    その場合は Original transfer method を見る。
#
# 侵害の疑い: デバイスコード認証から48時間以内の新規デバイス登録
#   User-Agent に Dsreg/10.0 や DeviceRegistrationClient`,
    },
    ioc: false,
    caveat:
      "Microsoft 管理ポリシー「Block device code flow」はレポート専用で自動作成され、放置すると導入から30日以上経過後に Microsoft が有効化する（2週間前に通知、Off でオプトアウト可）。正規利用がある環境は通知を見逃すと業務が止まる。またデバイスコード認証に特化したリスク検知は存在しないため、専用アラートが出ていないことを安全の根拠にしない。",
  },
  {
    slug: "infostealer-session-hijacking",
    name: "セッションCookie窃取（pass-the-cookie）",
    aka: "Lumma / StealC / REMUS / Storm / Vidar など",
    period: "継続中",
    surface: "ブラウザに認証情報・セッションを保存しているすべての端末",
    affected: ["バージョンではなく、スティーラーに感染したかで決まる"],
    exploited: "ongoing",
    firstCheck:
      "端末ではなくアカウント側を見る。サインイン中のセッション一覧と、IdP のサインインログ",
    command: {
      shell: "bash",
      code: `# 個人（ブラウザで開く）
# Google: アカウント → セキュリティ → お使いのデバイス → すべてのデバイスを管理
#   身に覚えのないセッションはサインアウト。
#   同じデバイス名が複数あるときは、その名前のセッションを全部切る。

# 組織（Microsoft Entra ID）
# ID Protection の検知を確認:
#   - Anomalous token            ... トークン再生の指標
#   - Unfamiliar sign-in properties ... 非対話型で出たら要精査
#   - Attacker in the Middle     ... セッション失効が必要になる場合あり`,
    },
    ioc: false,
    caveat:
      "検知の前提が2つ崩れている。① 地理的に一致するプロキシを使われるため impossible travel が出ない。② App-Bound Encryption 以降、スティーラーは端末で復号せず暗号化データを攻撃者サーバへ送るため、端末側の痕跡が減った。また機密クライアントの非対話型サインインのIPは、実際の送信元ではなく最初にトークンが発行されたときのIPが表示される。対応は「パスワード変更より先にセッション失効」。",
  },
  {
    slug: "clickfix",
    name: "ClickFix（偽CAPTCHAによる自己感染）",
    aka: "FileFix / GlitchFix / CrashFix",
    period: "継続中（2025年〜）",
    surface: "Windows 端末（利用者がコマンドを貼り付け実行）",
    affected: ["バージョンではなく操作。心当たりがあるかで判断する"],
    exploited: "ongoing",
    firstCheck: "Win+R 版は RunMRU、Win+X 版は PSReadLine 履歴を見る",
    command: {
      shell: "powershell",
      code: `# Win+R 版（LastWriteTime が感染時刻の目安）
Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\RunMRU" | Format-List

# Win+X 版（RunMRU には残らない）
Get-Content "$env:APPDATA\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt" |
  Select-String -Pattern "irm|iwr|iex|DownloadString|-w h"`,
    },
    ioc: false,
    caveat:
      "2026年10月以降は Win+X → I でターミナルを直接開かせる方式が主流（10月のペイロードの96%）。この亜種は RunMRU に残らない。また起動に失敗した場合も書き込まれないため、RunMRU が空でも安全の証明にはならない。",
  },
];
