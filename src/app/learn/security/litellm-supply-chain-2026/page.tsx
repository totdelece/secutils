import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "litellm-supply-chain-2026")!;

export default function Page() {
  return (
    <ArticleLayout article={article} faqInBody>
      <p>
        2026年10月21日、LLMゲートウェイとして広く使われている <strong>LiteLLM</strong> のバージョン <strong>1.107.0</strong> が、PyPI と Docker Hub／GHCR の両方で汚染された状態で公開されました。PyPI 上での公開はおよそ2時間、Dockerイメージは約2時間半です。
      </p>
      <p>
        この事案が他と違うのは、<strong>ベンダー自身が攻撃チェーンを分単位のタイムスタンプ付きで公開した</strong>点です。おかげで「何が根本原因で、どこで止められたのか」をかなり正確に追えます。
      </p>
      <p>
        そして技術的に最も重要なのは、仕込まれたマルウェアが <strong><code>.pth</code> ファイルと <code>sitecustomize.py</code></strong> を使っていたことです。つまり——
      </p>
      <p>
        <strong>LiteLLM を <code>import</code> しなくても、その環境で Python を起動しただけで実行されます。</strong>
      </p>
      <p>
        「インストールしたけど、まだ使っていないから大丈夫」は成り立ちません。この記事では、公式ポストモーテムと各社の解析をもとに、攻撃チェーン・マルウェアの仕組み・<strong>完全なIoC</strong>・確認手順をまとめます。
      </p>

      <h2>結論：4か月半放置された1本の鍵から始まった</h2>
      <table>
        <thead>
          <tr><th></th><th>内容</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>汚染バージョン</strong></td>
            <td><code>litellm==1.107.0</code>（7つのwheel全部）、および同バージョンのDockerイメージ</td>
          </tr>
          <tr>
            <td><strong>公開時間</strong></td>
            <td>PyPI: 11:39〜13:23 UTC（約1時間44分）／ Docker: 11:46〜14:20 UTC（約2時間34分）</td>
          </tr>
          <tr>
            <td><strong>根本原因</strong></td>
            <td><strong>2026年5月27日に公開リポジトリへコミットされた管理キーが、失効されないまま残っていた</strong></td>
          </tr>
          <tr>
            <td><strong>実行条件</strong></td>
            <td><strong>import 不要。</strong>その環境でPythonが起動すれば動く（<code>.pth</code> + <code>sitecustomize.py</code>）</td>
          </tr>
          <tr>
            <td><strong>盗むもの</strong></td>
            <td>ブラウザ保存パスワード、SSH/GPG鍵、クラウド認証情報、CI/CDシークレット、<strong>AI開発ツールの認証情報</strong>ほか16カテゴリ</td>
          </tr>
          <tr>
            <td><strong>追加機能</strong></td>
            <td><strong>1時間ごとに外部からコードを取得して実行</strong>するローダー（Linux/macOSのみ）</td>
          </tr>
          <tr>
            <td><strong>クリーンな版</strong></td>
            <td>1.106.4 / 1.106.3 / 1.106.2 / 1.106.1、バックポートの 1.105.5 / 1.104.7 / 1.103.9</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>1.107.0rc1 と 1.107.0rc2（リリース候補版）はクリーン</strong>です。汚染されたのは正式版だけでした。
      </p>

      <h2>攻撃チェーン：5月27日 → 10月10日 → 10月21日</h2>

      <h3>第1段階：鍵が漏れ、4か月半放置された</h3>
      <p>
        <strong>2026年5月27日 18:53 UTC</strong>、LiteLLM Agent Platform の管理キーが、公開リポジトリ <code>LiteLLM-Labs/lite-harness</code> に <code>opencode.json</code> としてコミットされました。
      </p>
      <p>
        <strong>3時間後に削除されています。</strong>しかし——
      </p>
      <ul>
        <li>ファイルを削除しても、<strong>コミット履歴には残ります</strong></li>
        <li>公開リポジトリなので、<strong>その間に取得されている前提で動く必要がありました</strong></li>
        <li><strong>鍵は失効（revoke）されませんでした</strong></li>
      </ul>
      <p>
        これが4か月半後に使われます。<strong>「すぐ消したから大丈夫」が通用しない</strong>典型例です。
      </p>

      <h3>第2段階：10月10日、鍵からGitHubトークンへ</h3>
      <table>
        <thead>
          <tr><th>時刻（UTC）</th><th>できごと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>10月10日 21:13〜21:28</td>
            <td>攻撃者が IP <code>69.48.229.143</code> から、漏れていた鍵で Agent Platform API にアクセス</td>
          </tr>
          <tr>
            <td>21:27:10</td>
            <td><code>GET /api/v1/managed_agents/agents?limit=100</code> への リクエストが、<strong>組織オーナーの GitHub CLI OAuthトークンを返した</strong></td>
          </tr>
          <tr>
            <td>22:11:45</td>
            <td>ブランチ <code>ci-tmp-a351cc</code> にコミット <code>b69bc36</code> を push。ワークフローが<strong>リポジトリのシークレット6件を webhook.site へ送出</strong>（別のメンテナの <code>GH_TOKEN</code> を含む）</td>
          </tr>
          <tr>
            <td>22:12:09</td>
            <td>ブランチ <code>ci-tmp-be33e9</code> にコミット <code>78d968b</code>。3人目のメンテナの <code>RELEASE_PLEASE_TOKEN</code> を窃取</td>
          </tr>
          <tr>
            <td>22:14:14 / 22:14:31</td>
            <td><strong>実行記録を削除</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        鍵1本から、<strong>3人のメンテナの権限</strong>へ広がっています。しかも<strong>CIワークフローをシークレットの吸い出し装置として使う</strong>という、正規機能だけで完結する手口です。
      </p>

      <h3>第3段階：10月21日、リリースパイプラインの乗っ取り</h3>
      <table>
        <thead>
          <tr><th>時刻（UTC）</th><th>できごと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>10:08</td>
            <td>コミット <code>9cf97e9</code>「ci: release from a fork source repository」で、リリースワークフローが <code>source_owner</code> 入力を受け付けるよう改変。<strong>ブランチ保護で最初は拒否されたが、オーナートークンで force-push して迂回</strong></td>
          </tr>
          <tr>
            <td>10:46:39〜11:08:09</td>
            <td>ステージングワークフローを、<strong>そっくりな組織名 <code>Berri-AI/litellm</code></strong>（正規は <code>BerriAI/litellm</code>・ハイフンなし）を指して実行</td>
          </tr>
          <tr>
            <td>11:11:18〜11:46:56</td>
            <td>2人目のメンテナのトークンで本番ゲートを承認。<strong>11:39:51〜11:40:13 に7つのwheelをPyPIへ</strong>、11:46:56 にDockerイメージを公開</td>
          </tr>
          <tr>
            <td>11:53〜12:24</td>
            <td>3人目のトークンで実行記録を削除。<strong>12:24:52 にオーナートークンで main を force-push して証拠を消去</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>ハイフン1つ違いの組織名</strong>（<code>Berri-AI</code> と <code>BerriAI</code>）が使われている点に注目してください。ワークフローのログを流し読みしただけでは、まず気づきません。
      </p>
      <p>
        この構図は、先に書いた<strong>「正規経路の武器化」</strong>そのものです。ゼロデイは使われておらず、全工程が<strong>盗んだトークンと正規の機能</strong>で実行されています。
      </p>
      <p>
        → <Link href="/learn/security/supply-chain-2026-provenance">サプライチェーン攻撃2026後半 - 署名も来歴も「有効」なまま汚染された</Link>
      </p>

      <h2>マルウェアの仕組み：import しなくても動く</h2>
      <p>
        wheel に追加されたのは次の3ファイルです。
      </p>
      <table>
        <thead>
          <tr><th>ファイル</th><th>役割</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>cook.pth</code>（12バイト）</td>
            <td>中身は <code>import cook</code> の1行だけ</td>
          </tr>
          <tr>
            <td><code>cook.py</code></td>
            <td>本体（1行に押し込んだ22,251文字）</td>
          </tr>
          <tr>
            <td><code>sitecustomize.py</code>（25,509バイト）</td>
            <td>フォールバック用の複製</td>
          </tr>
        </tbody>
      </table>
      <p>
        ここが肝心です。<strong><code>.pth</code> ファイルは、Python 起動時に <code>site</code> モジュールが自動的に処理します。</strong><code>import litellm</code> は必要ありません。
      </p>
      <ul>
        <li><code>python -c "print(1)"</code> ——<strong>動きます</strong></li>
        <li><code>pip list</code> ——<strong>動きます</strong></li>
        <li>その仮想環境を使う<strong>まったく別のスクリプト</strong>——<strong>動きます</strong></li>
      </ul>
      <p>
        <code>sitecustomize.py</code> も <code>.pth</code> 処理の後に自動 import されるため、二重になっています。<strong>「インストールしただけで、まだ使っていない」は安全の根拠になりません。</strong>
      </p>
      <p>
        重複実行を防ぐため、環境変数 <code>PRIVCOLLECT_ACTIVE=1</code> が使われていました。これは子プロセスにも継承されます。
      </p>

      <h3>何を盗むのか：16モジュール</h3>
      <p>
        スティーラー（内部名 <code>privcollect</code>）は16のモジュールで構成されています。範囲が異常に広いので、カテゴリで示します。
      </p>
      <table>
        <thead>
          <tr><th>カテゴリ</th><th>対象</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>ブラウザ</td>
            <td>Chrome / Chromium / Edge / Brave / Vivaldi / Opera / Firefox。<strong>保存パスワードを最大3,000件復号</strong>、Cookie、プロファイルごとの履歴上位300URL</td>
          </tr>
          <tr>
            <td>鍵・証明書</td>
            <td><code>~/.ssh/</code> 全ファイル、<code>~/.gnupg/</code>（GPG秘密鍵）、ホーム直下の <code>*.pem</code> <code>*.key</code> <code>*.pfx</code> <code>*.p12</code> <code>*.pk8</code> <code>*.ppk</code>、<code>/etc/ssl/private</code>、nginx・Apache のSSLディレクトリ、Let&apos;s Encrypt</td>
          </tr>
          <tr>
            <td>クラウド・開発</td>
            <td>AWS / Azure / gcloud の認証ファイル、<code>~/.kube/config</code>、Docker config、GitHub CLI トークン、<code>~/.netrc</code>、<code>.git-credentials</code>、<code>.npmrc</code>、<code>.pypirc</code>、Maven / Gradle / Composer / RubyGems / Cargo の設定、ホームと作業ディレクトリ配下2階層の <code>.env</code></td>
          </tr>
          <tr>
            <td>クラウドメタデータ</td>
            <td><strong>AWS IMDSv2（失敗時はv1）のロール認証情報</strong>、ECSタスク認証情報、GCPサービスアカウントトークン、Azureインスタンスメタデータ</td>
          </tr>
          <tr>
            <td>CI・インフラ</td>
            <td>GitLab Runner の設定、<strong>Jenkins の管理者パスワードとマスターキー</strong>、Vaultトークン、Terraform / Packer の認証情報、Kubernetes サービスアカウントトークン、<code>/run/secrets</code></td>
          </tr>
          <tr>
            <td>プロセス環境</td>
            <td>現在の環境変数に加え、<strong>読み取れるすべてのプロセスの <code>/proc/&lt;pid&gt;/environ</code></strong></td>
          </tr>
          <tr>
            <td>履歴</td>
            <td>bash / zsh / fish / Python / Node REPL、MySQL / psql / Redis / SQLite、<code>.viminfo</code>、PowerShell PSReadLine</td>
          </tr>
          <tr>
            <td>LiteLLM の DB</td>
            <td><code>DATABASE_URL</code> が設定されていれば、<strong>プロキシが保管している認証情報テーブルとモデル設定を直接SELECT</strong></td>
          </tr>
        </tbody>
      </table>

      <h3>特筆すべき：AI開発ツールが明確な標的になっている</h3>
      <p>
        16モジュールのうち1つが <code>ai_devtools</code> です。対象として報告されているものを挙げます。
      </p>
      <p>
        Claude Code および Claude Desktop、Cursor、Windsurf / Codeium、Kiro、Zed、GitHub Copilot、<strong>VS Code の MCP 設定</strong>、Cline・Roo・Cody・Claude Code の各拡張、Gemini CLI の OAuth 認証情報、Codex の <code>auth.json</code>、Continue、Aider、Goose、opencode、Qwen、Crush、amp、Factory、Trae、Ollama、Amazon Q、Hugging Face トークン。
      </p>
      <p>
        <strong>網羅的です。</strong>片手間に足したものではなく、AI開発ツールの認証情報を<strong>独立した収集対象のカテゴリとして設計している</strong>ことが分かります。
      </p>
      <p>
        これは8月のnpmワームが <code>.claude/settings.json</code> を永続化に使ったのと同じ流れです。<strong>AIコーディング環境が、攻撃者にとって明確な資産になりました。</strong>MCPサーバー経由のリスクは{" "}
        <Link href="/learn/security/mcp-security">MCPのセキュリティ</Link>{" "}
        で扱っています。
      </p>

      <h3>1時間ごとのリモートコードローダー</h3>
      <p>
        スティーラーとは別に、<strong>第2段階のバックドア</strong>が仕込まれていました。
      </p>
      <ul>
        <li>デーモンとして fork（<strong>Linux / macOS のみ</strong>。Windowsでは静かに失敗する）</li>
        <li><code>/tmp/remote_code_loader.lock</code> で多重起動を防止</li>
        <li><strong>1時間ごと</strong>に GitHub 上の「デッドドロップ」からホスト名を読む</li>
        <li>そのホストから <code>/codepy</code> を取得し、<strong><code>exec()</code> で実行</strong></li>
        <li>エラーはすべて握りつぶす</li>
      </ul>
      <p>
        デッドドロップに置かれていた値の履歴も公開されています。10月18日は <code>localhost:18909</code>、19日は <code>test.test.com:18909</code>、20日は空。<strong>公開直前まで試験運用されていた</strong>様子がうかがえます。
      </p>
      <p>
        重要なのは、<strong>この設計だと「何が実行されたか」は被害環境ごとに異なりうる</strong>ことです。スティーラーの挙動だけを前提に被害範囲を見積もると、過小評価になります。
      </p>

      <h2>IoC（侵害指標）</h2>
      <p>
        防御・調査目的で使ってください。URLは誤アクセスを避けるため一部を無害化表記にしています。
      </p>

      <h3>ファイル</h3>
      <table>
        <thead>
          <tr><th>ファイル</th><th>場所</th></tr>
        </thead>
        <tbody>
          <tr><td><code>cook.pth</code> / <code>cook.py</code> / <code>sitecustomize.py</code></td><td>site-packages 直下、Dockerでは <code>/app/.venv/lib/python3.13/site-packages/</code></td></tr>
          <tr><td><code>__pycache__/cook*.pyc</code> / <code>__pycache__/sitecustomize*.pyc</code></td><td>同上</td></tr>
          <tr><td><code>/tmp/.pc_once_72129118c59f5636c0bb</code></td><td>スティーラー完了マーカー</td></tr>
          <tr><td><code>/tmp/remote_code_loader.lock</code></td><td>ローダーのロック</td></tr>
          <tr><td><code>.pc_sq_*</code> / <code>.pc_e_*</code></td><td>一時ディレクトリ</td></tr>
        </tbody>
      </table>

      <h3>SHA-256（投下ファイル）</h3>
      <table>
        <thead>
          <tr><th>ファイル</th><th>SHA-256</th></tr>
        </thead>
        <tbody>
          <tr><td><code>cook.pth</code>（Linux/macOS）</td><td><code>7f191632e7320705d154b85204f1ae546b543acbd7e8861229b76f5042b92bdb</code></td></tr>
          <tr><td><code>cook.pth</code>（Windows）</td><td><code>84dc8c82c0a4a4a62552ef826b49fcc86d1a5c4a5d0f2c06665723f93d129d7d</code></td></tr>
          <tr><td><code>cook.py</code>（Linux/macOS）</td><td><code>9dd0a3926f96a37eb86cf1ee2310d9be93139cc4ebef3ef9e2efe9531390be25</code></td></tr>
          <tr><td><code>cook.py</code>（Windows）</td><td><code>03ac2a8b752605d1d7710979c17ff18b03dd978203ba23ba97fd8ce3d6f897ea</code></td></tr>
          <tr><td><code>sitecustomize.py</code>（Linux/macOS）</td><td><code>34bef04fe88ac9d0aae0475630b1738681d15b94f233ac8aa46eacf5968305fa</code></td></tr>
          <tr><td><code>sitecustomize.py</code>（Windows）</td><td><code>b6122440d0d9cb1eb1ade9933f49214da8c31288de7710c076c2680dfa528465</code></td></tr>
        </tbody>
      </table>

      <h3>SHA-256（配布物）</h3>
      <table>
        <thead>
          <tr><th>成果物</th><th>SHA-256</th></tr>
        </thead>
        <tbody>
          <tr><td><code>macosx_10_12_x86_64.whl</code></td><td><code>7598727f209d717041db37f7dca271d3a7d328a279890e0e1d55375729aeb86d</code></td></tr>
          <tr><td><code>macosx_11_0_arm64.whl</code></td><td><code>0aaf7ba346d41ef2f40390436738b001180d5a1c03aa093f121078a9969d9a1a</code></td></tr>
          <tr><td><code>manylinux_2_28_aarch64.whl</code></td><td><code>668169d35b87bf51324080390b1b1c5ab12bd335cfe5f1a99e3689abd5e02ae6</code></td></tr>
          <tr><td><code>manylinux_2_28_x86_64.whl</code></td><td><code>462d0c9f67ca522d9e0e4acd245e90b36ce0d5353604a66bb7c43a1ec4a6fcf7</code></td></tr>
          <tr><td><code>musllinux_1_2_aarch64.whl</code></td><td><code>c2e32d0ce2548aa662c18bf5001911a79fe5b30cf8357132275add02fdcde054</code></td></tr>
          <tr><td><code>musllinux_1_2_x86_64.whl</code></td><td><code>1bbce8caa94f01c0aaa0b7ddae51553a8a32e1ce53d96d44fe583272aff7ad00</code></td></tr>
          <tr><td><code>win_amd64.whl</code></td><td><code>12d4ccc5c6f8d35cf4f2cf233b7f3e418e863e657d81ff5f5fc9e210005b9484</code></td></tr>
          <tr><td><code>litellm-1.107.0.tar.gz</code></td><td><code>2befe2a79fb4fbbd9a543b5b40b530c8cffa8771bab22b8fb22b2e4ba7e1b819</code></td></tr>
        </tbody>
      </table>

      <h3>Dockerイメージ</h3>
      <ul>
        <li><code>ghcr.io/berriai/litellm</code>、<code>litellm-database</code>、<code>litellm-non_root</code>、<code>docker.io/litellm/litellm</code></li>
        <li>タグ：<code>v1.107.0</code> / <code>latest</code> / <code>main-latest</code> / <code>main-stable</code></li>
        <li>3バリアント × amd64・arm64 の<strong>6ビルドすべて</strong></li>
        <li>GHCR index: <code>sha256:1bbcb1443bc962e45f5aad53fe3d2c30600e0379715fb6c664cdd3ac126c339e</code></li>
        <li>GHCR amd64: <code>sha256:bd1aeee419ea36da9aa2b657288da4101887be468f020ac63d22ba6ed84a3ea5</code></li>
        <li>GHCR arm64: <code>sha256:56b74573eed6e4aafe4b50603dbe7853e0345f188c8e44a09f1098caf1f4bcdf</code></li>
      </ul>
      <p>
        <strong><code>latest</code> タグが汚染された</strong>点は見落とさないでください。バージョンを固定せず <code>latest</code> で運用していた環境は、意図せず取り込んだ可能性があります。
      </p>

      <h3>ネットワーク</h3>
      <table>
        <thead>
          <tr><th>種別</th><th>値</th></tr>
        </thead>
        <tbody>
          <tr><td>窃取先ドメイン</td><td><code>litellm[.]dev</code> / <code>www.litellm[.]dev</code>（2026年10月13日 00:45 UTC 登録・Cloudflare 背後）</td></tr>
          <tr><td>窃取先URL</td><td><code>hxxp://www.litellm[.]dev/healthcheck</code></td></tr>
          <tr><td>デッドドロップ</td><td><code>raw.githubusercontent[.]com/letters9813/pythonclient-test/main/domain.txt</code></td></tr>
          <tr><td>攻撃者IP</td><td><code>69.48.229.143</code>（10/10 API）、<code>199.91.221.39</code>（10/21 ワークフロー）、<code>168.100.8.57</code> / <code>165.227.201.8</code>（10/21 盗んだAWS認証情報の使用）</td></tr>
          <tr><td>シークレット送出先</td><td><code>webhook[.]site/65a42464-3cfa-4b02-a18c-17a6d7b86f37</code>、<code>webhook[.]site/4da03473-a3e7-4dc2-a087-9c564b4208e1</code></td></tr>
        </tbody>
      </table>
      <p>
        <strong>正規ドメインは <code>litellm.ai</code> です。</strong>窃取に使われた <code>litellm.dev</code> は、<strong>攻撃の8日前に取得された紛らわしいドメイン</strong>でした。
      </p>

      <h3>その他の識別子</h3>
      <ul>
        <li>スティーラー設定：<code>PC_TOKEN = &apos;XWiA8gZNa7NcX2XRoAEb&apos;</code></li>
        <li>User-Agent：<code>Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 10.0; WOW64; Trident/7.0)</code>（HTTPヘッダに <code>X-Token</code> と <code>X-SHA256</code>）</li>
        <li>RSA公開鍵 SPKI の SHA-256：<code>a898fd08ad220fed52488906eb45d196f332b972ad5d85214e7726545ecc4218</code></li>
        <li>攻撃者GitHubアカウント：<code>letters9813</code>（2026年10月13日 06:43 UTC 作成・削除済み）</li>
        <li>偽装組織：<code>github.com/Berri-AI/litellm</code>（正規は <code>BerriAI</code>）、悪性コミット <code>20535d8fa11f786a6c24df7488a0e449ed5f09ad</code></li>
        <li>悪性CIブランチ：<code>ci-tmp-a351cc</code> / <code>ci-tmp-be33e9</code> / <code>ci-tmp-4d8517</code>（<code>.github/workflows/cache.yml</code>、コミットメッセージ <code>ci: bump cache config</code>）</li>
        <li>ビルド設定の改変：<code>pyproject.toml</code> の <code>[tool.maturin]</code> に <code>data = &quot;cook&quot;</code> を追加</li>
      </ul>

      <h2>確認手順</h2>

      <h3>1. 汚染版が入っていないか</h3>
      <pre><code>{`pip show litellm | grep -i version
pip list 2>/dev/null | grep -i litellm

# 複数環境がある場合はまとめて
find / -name "litellm-1.107.0.dist-info" -maxdepth 8 2>/dev/null`}</code></pre>

      <h3>2. 投下ファイルの有無（最も確実）</h3>
      <pre><code>{`python -c "import site; print(site.getsitepackages())"

find / -name "cook.pth" -o -name "cook.py" 2>/dev/null
find / -name "sitecustomize.py" -not -path "*/cpython*" 2>/dev/null

ls -la /tmp/.pc_once_72129118c59f5636c0bb /tmp/remote_code_loader.lock 2>/dev/null`}</code></pre>
      <p>
        <strong><code>sitecustomize.py</code> が site-packages にあって、自分で置いた覚えがない場合は要注意</strong>です。
      </p>

      <h3>3. Dockerイメージ</h3>
      <pre><code>{`docker images --digests | grep -i litellm

# 該当ダイジェストが出たら汚染版
# sha256:1bbcb1443bc962e45f5aad53fe3d2c30600e0379715fb6c664cdd3ac126c339e`}</code></pre>

      <h3>4. 通信ログ</h3>
      <p>
        <strong>2026年10月21日以降</strong>について、<code>litellm.dev</code>（<code>.ai</code> ではない）への名前解決・通信、および上記の攻撃者IPを検索してください。プロキシやDNSのログが残っていれば、感染の有無を事後にも判定できます。
      </p>

      <h2>見つかった場合の対応</h2>
      <p>
        <strong>パッケージを入れ替えるだけでは終わりません。</strong>スティーラーが収集した範囲が広く、さらに1時間ごとに任意コードを実行できる状態だったためです。
      </p>
      <ol>
        <li><strong>該当ホスト／コンテナを隔離</strong>する</li>
        <li><strong>環境を作り直す</strong>。コンテナなら再ビルド、ホストなら再構築が確実</li>
        <li>
          <strong>認証情報をすべてローテーションする。</strong>対象は広範囲です
          <ul>
            <li>クラウド（AWS / Azure / GCP）のキーと、<strong>IMDS経由で取得されたロール認証情報</strong></li>
            <li>SSH鍵・GPG鍵（<strong>鍵ファイルごと再発行</strong>）</li>
            <li>GitHub / GitLab のトークン、<code>.npmrc</code> / <code>.pypirc</code> のトークン</li>
            <li>Kubernetes のサービスアカウントトークン、Vaultトークン、Jenkinsの資格情報</li>
            <li><strong>ブラウザに保存していたパスワード</strong>（最大3,000件が復号対象）</li>
            <li><strong>AI開発ツールのAPIキー</strong>（Anthropic / OpenAI / Google / Hugging Face ほか）</li>
            <li>LiteLLM プロキシのDBに保管していた<strong>すべてのモデルプロバイダ認証情報</strong></li>
          </ul>
        </li>
        <li><strong>盗んだ認証情報の使用痕跡を調べる</strong>。公式は10月21日16:20〜17:01 UTC に攻撃者が盗んだAWS認証情報を使用したと報告しています</li>
        <li>
          個人データが関わる場合、<strong>不正アクセスは件数に関係なく報告対象</strong>（施行規則7条3号）になり得ます → <Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>
        </li>
      </ol>
      <p>
        対応全体の進め方は{" "}
        <Link href="/learn/security/incident-response-guide">セキュリティインシデント対応手順</Link>{" "}
        を参照してください。
      </p>

      <h2>この事案から持ち帰るべきこと</h2>

      <h3>① 漏れた鍵は、消すのではなく失効させる</h3>
      <p>
        <strong>根本原因はこれ1点です。</strong>5月27日にコミットされた鍵は3時間後に削除されましたが、<strong>履歴には残り、失効もされなかった</strong>。4か月半後に使われました。
      </p>
      <p>
        公開リポジトリに秘密情報を入れてしまったら、<strong>「削除」は対応ではありません。</strong>やるべきは、①<strong>即座に失効・再発行</strong>、②履歴からの除去、③その鍵で何がされたかの確認、の順です。順番が重要で、<strong>最初にやるのは失効</strong>です。
      </p>

      <h3>② CIのシークレットは、ワークフローを書ける人全員に見える</h3>
      <p>
        攻撃者は、トークンを1本手に入れたあと<strong>ワークフローを追加してシークレットを外部に送信させました</strong>。脆弱性ではなく、CIの正規の機能です。
      </p>
      <ul>
        <li>シークレットを<strong>ジョブ単位にスコープ</strong>する</li>
        <li>本番公開用の認証情報は、<strong>保護された環境（environment）＋承認</strong>の後ろに置く</li>
        <li><strong>ブランチ保護を force-push で迂回できる権限</strong>を、誰が持っているか把握する（今回はオーナートークンで迂回されました）</li>
      </ul>

      <h3>③ latest タグは固定ではない</h3>
      <p>
        Dockerの <code>latest</code> / <code>main-latest</code> / <code>main-stable</code> が汚染対象に含まれていました。<strong>ダイジェスト（<code>sha256:</code>）で固定</strong>していれば、この窓に当たりません。
      </p>

      <h3>④ 「使っていないから大丈夫」は Python では成り立たない</h3>
      <p>
        <code>.pth</code> と <code>sitecustomize.py</code> は <strong>Python起動時に自動実行</strong>されます。依存として入っているだけで、インポートしていなくても動きます。<strong>インストールした時点で実行されたと考えてください。</strong>
      </p>

      <h2>チェックリスト</h2>
      <ul>
        <li>☐ <code>litellm==1.107.0</code> を2026年10月21日前後に<strong>インストールまたはビルド</strong>していないか確認した</li>
        <li>☐ Dockerの <code>latest</code> / <code>main-latest</code> / <code>main-stable</code> を当該時間帯に pull していないか確認した</li>
        <li>☐ site-packages に <code>cook.pth</code> / <code>cook.py</code> / <strong>覚えのない <code>sitecustomize.py</code></strong> がないか確認した</li>
        <li>☐ <code>/tmp/remote_code_loader.lock</code> と <code>/tmp/.pc_once_*</code> の有無を確認した</li>
        <li>☐ <code>litellm.dev</code>（<code>.ai</code> ではない）への通信をログ検索した</li>
        <li>☐ 該当した場合、<strong>環境を作り直した</strong>（パッケージの入れ替えで済ませていない）</li>
        <li>☐ 該当した場合、<strong>クラウド・SSH・GPG・CI・ブラウザ保存・AIツールの認証情報をすべてローテーション</strong>した</li>
        <li>☐ 自組織の公開リポジトリに、<strong>過去にコミットして削除しただけの秘密情報</strong>がないか確認した</li>
        <li>☐ CIのシークレットが<strong>ジョブ単位スコープ</strong>になっている</li>
        <li>☐ Dockerイメージを<strong>ダイジェストで固定</strong>している</li>
      </ul>

      <h2>実体験：「削除しただけ」をやらない仕組みにしてあるか</h2>
      <p>
        この事案で一番こたえたのは、<strong>根本原因が高度な攻撃ではなかった</strong>ことです。公開リポジトリに鍵をコミットしてしまい、3時間後に消したが失効させなかった。それだけで、4か月半後に組織全体が乗っ取られています。
      </p>
      <p>
        本サイトのリポジトリも<strong>公開（Public）</strong>です。そして実は、プロジェクトの運用ルールの先頭に「コミット＝全世界公開」と「万一漏れたら<strong>該当キーを即 rotate →履歴除去→force push</strong>」という手順が明記してあります。今回の事案は、<strong>その順序がなぜ「rotate が先」なのかを、実例で説明してくれた</strong>形になりました。削除を先にやって安心してしまうと、まさに LiteLLM と同じ経路をたどります。
      </p>
      <p>
        もう1つ、手を動かして実感したことがあります。IoC を整理するために <code>.pth</code> の挙動を調べ直したのですが、<strong>site-packages に <code>sitecustomize.py</code> が置けるという事実自体、普段まったく意識していませんでした</strong>。依存パッケージの危険性を「import したら何が起きるか」で考えていたわけです。実際には<strong>インタプリタの起動そのものがトリガー</strong>になりうる。<code>--ignore-scripts</code> のような npm 側の発想を Python にそのまま持ち込むと、この経路を見落とします。
      </p>
      <p>
        そして <code>ai_devtools</code> モジュールの対象リストを読んだときが、一番ぞっとしました。Claude Code、Cursor、Copilot、Gemini CLI、MCP の設定……<strong>自分が日常的に使っているものが、ほぼ全部並んでいる</strong>。8月のnpmワームが <code>.claude/settings.json</code> を永続化に使っていたのと合わせると、<strong>AI開発環境はもう「狙われていない領域」ではない</strong>とはっきり分かります。
      </p>
      <p>
        なお本サイトは Node.js 製で Python 環境を本番に持たないため、今回の影響はありません。ただし<strong>ローカルの開発端末は別</strong>なので、そちらは上の手順で確認しました。該当はありませんでした。
      </p>

      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>LiteLLM 公式</strong>「Contained: Oct 21, 2026 LiteLLM release v1.107.0 Compromised」および「The attack chain behind the v1.107.0 LiteLLM release」── 攻撃チェーンの分単位タイムライン、漏えいした管理キーの経緯（2026年5月27日 18:53 UTC に <code>LiteLLM-Labs/lite-harness</code> へ <code>opencode.json</code> としてコミット、3時間後に削除、失効されず）、10月10日の API アクセスとトークン窃取、10月21日のリリースパイプライン乗っ取りと証拠消去、クリーンなバージョン
        </li>
        <li>
          <strong>StepSecurity</strong>「litellm 1.107.0 Compromised on PyPI and Docker」── <code>cook.pth</code> / <code>cook.py</code> / <code>sitecustomize.py</code> の構成とサイズ、<code>.pth</code> による起動時実行、<code>PRIVCOLLECT_ACTIVE</code>、16モジュールの収集対象、暗号化と送出形式、リモートコードローダーの設定とデッドドロップ履歴、全ファイルのSHA-256、Dockerイメージのダイジェスト、攻撃者インフラとIP、悪性ブランチ名
        </li>
        <li>
          <strong>Chainguard</strong>「LiteLLM attacked again」── PyPI 公開時刻（11:39 UTC）と検知（11:55 UTC・16分後）、Dockerイメージの対象タグ、公開時間の窓
        </li>
        <li>
          <strong>各社の解析</strong>（Socket / Datadog Security Labs / BleepingComputer ほか）── 影響範囲と対応手順
        </li>
      </ul>
      <p>
        IoC は防御・調査目的での利用を想定しています。本記事に攻撃の実証コードは含めていません。状況は更新されるため、対応時は LiteLLM 公式および各ベンダーの最新情報をご確認ください。
      </p>

      <h2>よくある質問</h2>
      <h3>LiteLLM のどのバージョンが危険ですか？</h3>
      <p>
        汚染されたのは 1.107.0 の正式版です。PyPI 上の7つのwheelすべてと、同バージョンの Docker イメージ（ghcr.io/berriai/litellm、litellm-database、litellm-non_root、docker.io/litellm/litellm）が対象で、タグは v1.107.0 のほか latest、main-latest、main-stable も含まれます。公開時間は PyPI が11:39〜13:23 UTC、Docker が11:46〜14:20 UTC（いずれも2026年10月21日）です。リリース候補版の 1.107.0rc1 と 1.107.0rc2 はクリーンです。クリーンな版は 1.106.4 / 1.106.3 / 1.106.2 / 1.106.1 と、バックポートの 1.105.5 / 1.104.7 / 1.103.9 です。
      </p>

      <h3>インストールしただけで、まだ使っていません。安全ですか？</h3>
      <p>
        安全ではありません。このマルウェアは .pth ファイルと sitecustomize.py を使っており、どちらも Python インタプリタの起動時に site モジュールによって自動処理されます。import litellm は不要で、その環境で python コマンドを実行しただけ、あるいは pip list を叩いただけでも動作します。インストールまたはイメージの起動が行われた時点で、実行されたと考えて対応してください。
      </p>

      <h3>自分の環境が感染しているか、どう確認すればよいですか？</h3>
      <p>
        site-packages を確認するのが最も確実です。python -c "import site; print(site.getsitepackages())" で場所を調べ、cook.pth、cook.py、そして自分で置いた覚えのない sitecustomize.py がないかを見てください。あわせて /tmp/.pc_once_72129118c59f5636c0bb と /tmp/remote_code_loader.lock の有無、docker images --digests での該当ダイジェストの確認、そして2026年10月21日以降のログで litellm.dev（.ai ではありません）への通信を検索してください。
      </p>

      <h3>根本原因は何だったのですか？</h3>
      <p>
        2026年5月27日に、LiteLLM Agent Platform の管理キーが公開リポジトリ LiteLLM-Labs/lite-harness へ opencode.json としてコミットされたことです。3時間後にファイルは削除されましたが、コミット履歴には残り、かつ鍵が失効されませんでした。攻撃者は10月10日にこの鍵で Agent Platform の API にアクセスし、組織オーナーの GitHub CLI OAuth トークンを取得しています。そこから CI ワークフローを追加して他のメンテナのシークレットを外部へ送出させ、最終的にリリースパイプラインを掌握しました。公開リポジトリに秘密情報を入れてしまった場合、削除では対応になりません。まず失効と再発行を行ってください。
      </p>

      <h3>パッケージを入れ替えれば対応は完了ですか？</h3>
      <p>
        完了しません。スティーラーはブラウザ保存パスワード（最大3,000件を復号）、SSH鍵、GPG鍵、クラウド認証情報、IMDS経由のロール認証情報、Kubernetes・Vault・Jenkins の資格情報、AI開発ツールのトークン、LiteLLM プロキシのDBに保管された認証情報など広範囲を収集します。さらに1時間ごとに外部から取得したコードを実行するローダーも仕込まれていたため、環境ごとに追加で何が実行されたか分かりません。該当ホストやコンテナは隔離して作り直し、収集対象になりうる認証情報をすべてローテーションしてください。
      </p>

      <h3>Docker で latest を使っていました。影響はありますか？</h3>
      <p>
        可能性があります。汚染対象には v1.107.0 だけでなく latest、main-latest、main-stable のタグも含まれていました。2026年10月21日の11:46〜14:20 UTC にこれらのタグを pull していた場合は該当します。docker images --digests でダイジェストを確認し、GHCR index の sha256:1bbcb1443bc962e45f5aad53fe3d2c30600e0379715fb6c664cdd3ac126c339e などと照合してください。今後の対策としては、タグではなくダイジェストでイメージを固定することが有効です。
      </p>

      <h2>おわりに</h2>
      <p>
        この事案は、<strong>技術的に高度だったから成立したのではありません</strong>。公開リポジトリに入ってしまった鍵を失効させなかった——その1点から、組織オーナーのトークン、3人のメンテナの権限、そしてリリースパイプラインまでが順に落ちています。ゼロデイは1つも使われていません。
      </p>
      <p>
        一方で、ベンダーが<strong>分単位の攻撃チェーンを公開した</strong>ことで、防御側は非常に多くを学べる状態になりました。インシデントの透明な公開が、業界全体の防御力を上げる good example だと思います。
      </p>
      <p>
        今日できることを1つ挙げるなら、<strong>自分の公開リポジトリの履歴に、過去「消しただけ」の秘密情報が残っていないかを確認すること</strong>です。消した記憶があるものほど、失効されていない可能性があります。
      </p>
    </ArticleLayout>
  );
}
