import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "supply-chain-2026-provenance")!;

export default function Page() {
  return (
    <ArticleLayout article={article} faqInBody>
      <p>
        サプライチェーン攻撃の対策として、ここ数年ずっと推奨されてきたものがあります。<strong>Trusted Publishing（OIDC）と provenance（来歴）</strong>です。長命なトークンをやめ、CIから短命の認証で公開し、「どのソースのどのCIから来たか」を暗号学的に検証できるようにする。本サイトでも、そう書いてきました。
      </p>
      <p>
        <strong>2026年8月4日の攻撃は、それを有効なまま突破しました。</strong>汚染された444〜868パッケージはすべて、<strong>GitHub Actions が署名した正規の provenance 付きで npm に公開</strong>されています。暗号学的な検証は、すべて通ります。
      </p>
      <p>
        この記事では、2026年後半に起きた一連の事案を追いながら、<strong>provenance が何を証明していて、何を証明していないのか</strong>を整理します。そして、攻撃者が新たに使い始めた永続化先——<strong>AIコーディングエージェントの設定ファイル</strong>——についても扱います。
      </p>
      <p>
        最後に、<strong>本サイトのリポジトリが該当するかを実際に調べた手順と結果</strong>を載せます。結論から言うと、問題のパッケージは<strong>3つとも依存ツリーに入っていました</strong>。
      </p>

      <h2>結論：攻撃は「偽物を混ぜる」から「本物の経路を乗っ取る」へ移った</h2>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>これまで主流だった形</th>
            <th>2026年後半に目立つ形</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>やり方</strong></td>
            <td>似た名前の偽パッケージを置く（タイポスクワッティング等）</td>
            <td><strong>正規メンテナのアカウントを奪い、正規のリリース手順で公開する</strong></td>
          </tr>
          <tr>
            <td><strong>入口</strong></td>
            <td>利用者の打ち間違い・確認不足</td>
            <td><strong>トークンの窃取</strong>（ゼロデイではない）</td>
          </tr>
          <tr>
            <td><strong>署名・来歴</strong></td>
            <td>無い、または検証で弾ける</td>
            <td><strong>有効。すべての検証を通過する</strong></td>
          </tr>
          <tr>
            <td><strong>気づき方</strong></td>
            <td>名前をよく見れば分かる</td>
            <td><strong>名前も署名も正しいので、見ただけでは分からない</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        10月の事案群を追跡したレポートは、この共通点を<strong>「正規チャネルの武器化」</strong>と表現しています。Trusted Publishing、リリースワークフロー、公式アップデートサーバー、署名済みリモートコマンド、公式リリースページ——<strong>信頼の土台として用意された仕組みが、そのまま配送路になりました</strong>。
      </p>
      <p>
        攻撃の6類型そのものの整理は{" "}
        <Link href="/learn/security/supply-chain-attacks">ソフトウェアサプライチェーン攻撃 - npm/PyPIの6類型と防御</Link>{" "}
        にまとめています。この記事は、そこに<strong>「正規経路の武器化」という新しい軸</strong>を足すものです。
      </p>

      <h2>2026年8月4日：keyv を起点に2億…ではなく20億</h2>
      <p>
        発端は、キャッシュ系ライブラリ群のメンテナの<strong>GitHubアカウント乗っ取り</strong>でした。攻撃者は main ブランチへ直接コードを push し、<strong>正規のリリースワークフローを動かして</strong>新バージョンを公開しました。
      </p>
      <p>
        直接汚染された主なパッケージと、その月間ダウンロード数です。
      </p>
      <table>
        <thead>
          <tr><th>パッケージ</th><th>月間DL</th><th>汚染版（2026-08-04公開）</th></tr>
        </thead>
        <tbody>
          <tr><td><code>keyv</code></td><td>約6.04億</td><td>6.0.0</td></tr>
          <tr><td><code>flat-cache</code></td><td>約5.80億</td><td>6.1.24</td></tr>
          <tr><td><code>file-entry-cache</code></td><td>約5.71億</td><td>11.1.6</td></tr>
          <tr><td><code>cacheable-request</code></td><td>約1.37億</td><td>—</td></tr>
        </tbody>
      </table>
      <p>
        ここから<strong>ワームとして自己増殖</strong>しました。感染した開発者のトークンを使い、その人が公開権限を持つ他のパッケージへ自動的に感染を広げます。報告された規模は、調査の進展とともに<strong>444パッケージ／1,381バージョンから868パッケージへ更新</strong>され、合計<strong>月間20億インストール超</strong>に達しました。
      </p>
      <p>
        <strong>名称は情報源によって異なります。</strong>「Shai-Hulud」の新たな波とするもの、「ChainDrop」と呼ぶもの、「Mini Shai-Hulud」と整理するものがあります。本記事では混乱を避けるため<strong>「2026年8月の波」</strong>と呼びます。
      </p>

      <h3>実行のされ方</h3>
      <p>
        各パッケージに <code>setup.mjs</code> と <code>Math_Symbol.js</code> の2ファイルが追加され、<code>package.json</code> に次のフックが仕込まれました。
      </p>
      <pre><code>{`"scripts": {
  "preinstall": "node setup.mjs"
}`}</code></pre>
      <p>
        <code>npm install</code> するだけで自動実行されます。<code>setup.mjs</code> が Bun ランタイムを取得し、約728KBに難読化された <code>Math_Symbol.js</code> が動く、という構成でした。
      </p>
      <p>
        窃取対象は、npmトークン、GitHubトークン、AWS認証情報、Kubernetesのシークレット、HashiCorp Vault のトークン、Stripe／Slack のトークン、そしてファイルシステム上の各種秘密情報です。
      </p>

      <h3>C2：スマートコントラクトで落とせない</h3>
      <p>
        窃取結果の送出は主に GitHub リポジトリ経由で、フォールバックとして外部ホストが使われました。注目すべきは<strong>インフラの切り替えが Ethereum のスマートコントラクトで制御されていた</strong>点です。
      </p>
      <p>
        通常、C2サーバーのドメインやIPは特定されれば停止できます。ところが接続先の指定をブロックチェーン上に置かれると、<strong>テイクダウンの対象がありません</strong>。改ざんも停止もできない公開台帳を、攻撃インフラの可用性のために使うという発想です。
      </p>

      <h2>核心：provenance は何を証明し、何を証明しないのか</h2>
      <p>
        この攻撃で最も重要な事実は、規模ではありません。
      </p>
      <blockquote>
        <p>
          汚染されたtarballはすべて、GitHub Actions が署名した有効な npm provenance を持っている。暗号学的な検証はすべて通る
        </p>
      </blockquote>
      <p>
        なぜそうなるのか。整理すると明快です。
      </p>
      <blockquote>
        <p>
          provenance が証明するのは、そのパッケージが<strong>特定のワークフローから来た</strong>ということである。そのワークフローを起動した人物が<strong>正当な意図で行動していたことは証明しない</strong>
        </p>
      </blockquote>
      <table>
        <thead>
          <tr><th>provenance が証明すること</th><th>provenance が証明しないこと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>特定のビルド工程から生成された</td>
            <td>その工程を起動した人物が正当だった</td>
          </tr>
          <tr>
            <td>GitHub Actions が署名した</td>
            <td>リリース時点でソースリポジトリが汚染されていなかった</td>
          </tr>
          <tr>
            <td>改ざんされていない</td>
            <td>ワークフロー自体が内部から操作されていない</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>provenance は「出所」を証明する仕組みであって、「中身が善良である」ことを証明する仕組みではありません。</strong>攻撃者が正規のアカウントと正規のCIを使った時点で、署名は正しく付きます。
      </p>
      <p>
        誤解しないでいただきたいのは、<strong>provenance が無意味になったわけではない</strong>ということです。出所不明のパッケージや、ビルド工程を偽装した攻撃には依然として有効です。無効になったのは<strong>「provenance が有効だから安全」という推論のほう</strong>です。
      </p>

      <h2>Black October：正規経路の武器化が1か月に集中した</h2>
      <p>
        2026年10月は、同じ構図の事案が立て続けに起きました。
      </p>
      <table>
        <thead>
          <tr><th>日付</th><th>対象</th><th>何が悪用されたか</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>10月5日</td>
            <td><code>@subql/common</code> 5.8.3（npm）</td>
            <td><strong>公開ワークフローが改ざん</strong>され、ローカルビルドが外部アーカイブに差し替えられた。開発者とCIのシークレットが窃取</td>
          </tr>
          <tr>
            <td>10月8日</td>
            <td>Tensorlake 0.5.144（npm）</td>
            <td>不正なコミットが<strong>リリースを起動</strong>。preinstall でnpm・GitHub・AWS・Vault・Kubernetes のシークレットと<strong>AI関連の設定</strong>を収集</td>
          </tr>
          <tr>
            <td>10月19日</td>
            <td>OVHcloud CLI v0.11.0〜v0.15.0</td>
            <td>コントリビュータのアカウント乗っ取りで、<strong>公式リリースページの成果物とチェックサムを同時に差し替え</strong>。影響は94分間のインストール分（<Link href="/learn/security/ovhcloud-cli-supply-chain-2026">詳細記事</Link>）</td>
          </tr>
          <tr>
            <td>10月21日</td>
            <td>LiteLLM 1.107.0（PyPI / Docker Hub）</td>
            <td>GitHub CLI の<strong>OAuthトークン窃取</strong>により攻撃者リポジトリからビルド。7つのwheelと複数のコンテナイメージが汚染（<Link href="/learn/security/litellm-supply-chain-2026">詳細記事</Link>）</td>
          </tr>
        </tbody>
      </table>
      <p>
        10月19日の事例がとくに示唆的です。<strong>チェックサムによる検証は、攻撃者が成果物と検証ファイルの両方を差し替えられる位置にいれば機能しません。</strong>「ハッシュを確認したから安全」も、provenance と同じ構造の推論です。
      </p>
      <p>
        ただし<strong>この事案を見つけたのも、ハッシュ検証でした。</strong>ある利用者が<strong>自分のリポジトリにSHA-256をピン留め</strong>しており、そのCIが不一致で落ちたことが発覚のきっかけです。<strong>配布元の <code>checksums.txt</code> と照合する</strong>のと、<strong>期待値を自分側に持つ</strong>のとでは、同じ作業に見えて結果が正反対になりました。期待値の置き場所が勝負を決めています。
      </p>
      <p>
        → <Link href="/learn/security/ovhcloud-cli-supply-chain-2026">OVHcloud CLI 改ざん事件 - 公式チェックサムも差し替えられていた</Link>
      </p>
      <p>
        11月も続いています。11月10〜12日には複数のリポジトリで<strong>GitHub Actions のワークフローに悪性コードが注入</strong>され、11月16日には npm の <code>@wppconnect-team/wppconnect</code> 2.4.1、11月18日には PyPI の <code>agent-framework</code> にインフォスティーラーが仕込まれました。
      </p>
      <p>
        追跡レポートが挙げる共通点のうち、特に重要なものを引用します。
      </p>
      <ul>
        <li><strong>ゼロデイではなくトークン窃取</strong>：新しい脆弱性を見つけるのではなく、盗んだ認証情報（GitHub PAT、OAuthトークン等）で正規の権限を使う</li>
        <li><strong>検証の迂回</strong>：チェックサムやタグの検証は、攻撃者が検証対象と検証材料の両方を変更できると意味を失う</li>
        <li><strong>AI認証情報が主要な標的</strong>：AIの推論APIキーやプロバイダ認証情報が明確に狙われている</li>
        <li><strong>不完全なローテーション</strong>：事故後のトークン再発行で見落とした管理者トークンから、二度目の侵害が起きた例がある</li>
      </ul>
      <p>
        トークン窃取が起点である以上、<strong>認証情報を盗む手口そのものへの対策</strong>が効きます（{" "}
        <Link href="/learn/security/infostealer-session-hijacking">インフォスティーラーとセッションCookie窃取</Link>{" "}
        ／{" "}
        <Link href="/learn/security/mfa-totp-fido2">フィッシング耐性のある認証の選び方</Link>{" "}
        ）。
      </p>

      <h2>新しい永続化先：AIエージェントの設定ファイル</h2>
      <p>
        8月の波で特徴的だったのが、<strong>永続化の方法</strong>です。マルウェアは到達できるすべてのブランチにコミットしたうえで、次のファイルに自動実行のフックを追加しました。
      </p>
      <ul>
        <li><strong><code>.claude/settings.json</code></strong> ── Claude Code のセッション開始時フック</li>
        <li><strong><code>.vscode/tasks.json</code></strong> ── VS Code のフォルダを開いたときのタスク</li>
      </ul>
      <p>
        これが厄介なのは、<strong>従来のスキャン対象に入っていない</strong>からです。依存関係スキャナは <code>package.json</code> と lockfile を見ます。SASTはソースコードを見ます。しかし<strong>エディタやAIエージェントの設定ファイルを読むスキャナは、ほとんどありません</strong>。
      </p>
      <p>
        しかもこれらは<strong>リポジトリにコミットされる</strong>ファイルです。つまり、
      </p>
      <ul>
        <li>汚染されたリポジトリを <code>git clone</code> して、</li>
        <li>VS Code で開く、あるいは AIエージェントを起動する</li>
      </ul>
      <p>
        それだけで実行されます。<code>npm install</code> すら不要です。<strong>「依存パッケージを入れなければ安全」という前提が崩れています。</strong>
      </p>
      <p>
        AIエージェント基盤そのもののサプライチェーンについては{" "}
        <Link href="/learn/security/mcp-security">MCPのセキュリティ</Link>{" "}
        で、エージェントが外部入力に操られる問題は{" "}
        <Link href="/learn/security/prompt-injection">プロンプトインジェクション総論</Link>{" "}
        で扱っています。
      </p>

      <h2>実測：本サイトのリポジトリを調べてみた</h2>
      <p>
        記事を書くだけでは意味がないので、自分のリポジトリを実際に確認しました。手順をそのまま載せます。
      </p>

      <h3>手順1：該当パッケージが依存ツリーにあるか</h3>
      <p>
        <code>package-lock.json</code> を直接検索します。直接依存でなくても、間接依存として入っていることが多いためです。
      </p>
      <pre><code>{`$ node -e "
const l=require('./package-lock.json');
for (const p of ['keyv','flat-cache','file-entry-cache','cacheable-request']) {
  const hits=Object.entries(l.packages||{}).filter(([k])=>k.endsWith('node_modules/'+p));
  console.log(p+': '+(hits.length?hits.map(([k,o])=>o.version).join(', '):'なし'));
}"

keyv: 4.5.4
flat-cache: 4.0.1
file-entry-cache: 8.0.0
cacheable-request: なし`}</code></pre>
      <p>
        <strong>3つとも入っていました。</strong>直接インストールした覚えはありません。ESLint の依存として連れてこられたものです。<strong>「使っていないつもりのパッケージが入っている」が普通に起きる</strong>ことの実例でもあります。
      </p>

      <h3>手順2：そのバージョンが汚染版かどうか</h3>
      <p>
        ここが肝心です。バージョン番号だけ見ても判断できないので、<strong>npm レジストリの公開日</strong>を確認します。汚染版が公開されたのは <strong>2026年8月4日</strong>でした。
      </p>
      <pre><code>{`$ curl -s https://registry.npmjs.org/keyv | node -e "..."

### keyv
  導入版 4.5.4 の公開日: 2023-10-07
  latest: 6.1.0 (2026-10-06)
  2026-08-03〜08 公開版: 6.0.0-rc.1@2026-08-03, 6.0.0@2026-08-04

### flat-cache
  導入版 4.0.1 の公開日: 2024-03-02
  latest: 6.1.23 (2026-06-27)
  2026-08-03〜08 公開版: 6.1.24@2026-08-04

### file-entry-cache
  導入版 8.0.0 の公開日: 2023-12-18
  latest: 11.1.5 (2026-06-27)
  2026-08-03〜08 公開版: 11.1.6@2026-08-04`}</code></pre>
      <p>
        導入されている版は<strong>いずれも2023〜2024年の公開</strong>で、攻撃の2年前のものでした。<strong>該当なし</strong>です。
      </p>
      <p>
        ここで面白いものが見えます。<strong><code>flat-cache</code> と <code>file-entry-cache</code> の latest が、汚染版より古い日付に戻っています。</strong>6.1.24（8月4日公開）が出たあとの latest が 6.1.23（6月27日公開）。<strong>汚染版が削除され、latest が巻き戻された痕跡</strong>です。レジストリの時系列に、事件がそのまま残っています。
      </p>
      <p>
        皮肉なことに、<strong>依存を更新せず放置していたことが、今回は結果的に守りになりました</strong>。ただしこれは運であって戦略ではありません。古い依存は別の既知脆弱性を抱えるので、推奨される姿勢ではありません。実際、本サイトでも先日 <code>npm audit</code> の19件を潰したばかりです（{" "}
        <Link href="/learn/security/vulnerability-prioritization">脆弱性の優先順位の付け方</Link>{" "}
        ）。<strong>効いたのは「更新しないこと」ではなく、記事中で挙げた「公開直後の新バージョンを即採用しないクールダウン」のほう</strong>だと理解すべきです。
      </p>

      <h3>手順3：永続化されていないか</h3>
      <pre><code>{`$ ls .claude/settings.json .vscode/tasks.json
$ find . -name "setup.mjs" -o -name "Math_Symbol.js"`}</code></pre>
      <p>
        本サイトのリポジトリには <code>.claude/settings.json</code> が<strong>実在しました</strong>。中身を確認したところ、Claude Code の権限許可リストだけで、<strong>悪性のフックは含まれていませんでした</strong>。<code>.vscode/tasks.json</code> は存在せず、<code>setup.mjs</code> / <code>Math_Symbol.js</code> も見つかりませんでした。
      </p>
      <p>
        とはいえ、<strong>このファイルが自分のリポジトリにあると意識していなかった</strong>のは事実です。「攻撃者が狙う場所に、自分のリポジトリにもファイルがある」と知っているかどうかで、次に見るべき場所が変わります。
      </p>

      <h3>手順4：インストールスクリプトを持つ依存の棚卸し</h3>
      <pre><code>{`$ node -e "
const l=require('./package-lock.json');
for(const [k,o] of Object.entries(l.packages||{})) if(o.hasInstallScript) console.log(k,o.version);"

node_modules/unrs-resolver 1.11.1`}</code></pre>
      <p>
        <strong>install スクリプトを持つ依存は1件だけ</strong>でした。これが少ないほど、<code>--ignore-scripts</code> を既定にしたときの影響が小さく、preinstall 型の攻撃に対する露出も小さくなります。<strong>自分の数を知っておくと、対策の実現可能性が判断できます。</strong>
      </p>

      <h2>では、何をすればいいのか</h2>
      <p>
        provenance を捨てる話ではありません。<strong>「署名が有効＝安全」という推論をやめ、別の層を足す</strong>という話です。
      </p>

      <h3>いちばん効くのは「時間を置く」</h3>
      <p>
        今回の事案に共通して効いたであろう対策は、<strong>公開直後のバージョンを即座に採用しないこと</strong>です。
      </p>
      <ul>
        <li>8月の波は、公開から数時間で検知・報告が始まりました</li>
        <li>OVHcloud CLI の汚染成果物が公開されていたのは<strong>94分間</strong>です</li>
      </ul>
      <p>
        <strong>数日のクールダウンを置くだけで、これらの窓からは外れます。</strong>署名検証と違い、攻撃者がどれだけ正規の経路を使っても無効化できません。CI の自動更新を「即時マージ」にしている場合は、ここを見直す価値があります。
      </p>

      <h3>実行の機会を減らす</h3>
      <ul>
        <li><strong><code>--ignore-scripts</code> を既定に</strong>して、必要なものだけ明示的に許可する（上の手順4で、自分の場合は1件だけだと分かりました）</li>
        <li><strong>CIのシークレットをジョブ単位にスコープ</strong>し、ビルドジョブから本番のクラウド鍵が見えないようにする</li>
        <li><strong>短命トークン</strong>を使い、窃取されても使える時間を限る</li>
      </ul>

      <h3>スキャン対象を広げる</h3>
      <ul>
        <li><strong><code>.claude/settings.json</code>・<code>.vscode/tasks.json</code> などエディタ／エージェントの設定ファイル</strong>を、レビュー対象とスキャン対象に含める</li>
        <li>これらのファイルの<strong>変更を通知</strong>するようにする（CODEOWNERS や差分レビューの必須化）</li>
      </ul>

      <p>
        <strong>ただし、署名確認をやめる話ではありません。</strong>2026年11月の Q-Dir / DesktopOK の事案では、配布元サーバー上でファイルが差し替えられただけだったため、<strong>悪性インストーラには署名がなく、サイズも正規版の約2倍</strong>でした。<strong>こちらは署名とハッシュを見ていれば気づけた</strong>タイプです。2つの事案は、同じ防御策が効くケースと効かないケースを示しています。
      </p>
      <p>
        → <Link href="/learn/security/qdir-desktopok-supply-chain">Q-Dir・DesktopOK 改ざん事件 - 公式サイトからRATが配られた</Link>
      </p>

      <h3>壊れた前提を直す</h3>
      <ul>
        <li>「<strong>署名が有効だから安全</strong>」→ 出所が確かめられただけ</li>
        <li>「<strong>チェックサムが一致したから安全</strong>」→ 検証材料も差し替えられる位置に攻撃者がいれば無意味</li>
        <li>「<strong>install しなければ安全</strong>」→ clone して開くだけで動くものがある</li>
        <li>「<strong>有名パッケージだから安全</strong>」→ 月間6億DLのパッケージが起点になった</li>
      </ul>

      <h2>チェックリスト</h2>
      <ul>
        <li>☐ <code>package-lock.json</code> を<strong>直接検索</strong>して、話題のパッケージが間接依存で入っていないか確認できる</li>
        <li>☐ 汚染の判定を<strong>バージョン番号ではなく公開日</strong>で行える（レジストリのtimeを見る）</li>
        <li>☐ 新バージョンの採用に<strong>クールダウン期間</strong>を設けている</li>
        <li>☐ 依存の自動更新を<strong>即時マージにしていない</strong></li>
        <li>☐ <code>--ignore-scripts</code> を既定にし、<strong>install スクリプトを持つ依存の数を把握</strong>している</li>
        <li>☐ CIシークレットがジョブ単位スコープで、<strong>ビルドから本番鍵が見えない</strong></li>
        <li>☐ <strong><code>.claude/settings.json</code> / <code>.vscode/tasks.json</code></strong> をレビュー対象に含めている</li>
        <li>☐ 公開アカウントに<strong>フィッシング耐性MFA</strong>（Passkey/FIDO2）を設定している</li>
        <li>☐ 侵害時のトークン rotate 手順があり、<strong>管理者トークンを含めて</strong>漏れなく回せる</li>
        <li>☐ 「署名が有効＝安全」と<strong>推論していない</strong></li>
      </ul>

      <h2>実体験：推奨していた対策が、翌シーズンに破られていた</h2>
      <p>
        本サイトのサプライチェーン攻撃の記事には、防御策として <strong>Trusted Publishing（OIDC）</strong>と<strong>署名・来歴（provenance）</strong>を挙げています。書いた時点では、これは順当な推奨でした。
      </p>
      <p>
        今回調べていて、<strong>その推奨が部分的に古くなっていた</strong>と分かりました。8月の波は、まさにその仕組みを通って配送されています。記事の該当箇所には注記を足しましたが、<strong>「ベストプラクティスとして広く推奨されているもの」にも賞味期限がある</strong>と実感しました。1年前の正解が、今年も正解とは限りません。
      </p>
      <p>
        もう1つ、手を動かして分かったことがあります。<strong>keyv・flat-cache・file-entry-cache が自分の依存ツリーに入っていた</strong>ことです。どれも直接インストールした覚えはなく、ESLint の依存として連れてこられていました。<strong>ニュースを読んで「自分には関係ない」と思っていたものが、実は入っていた</strong>わけです。該当するかどうかは、記事を読んで判断するのではなく、<strong>lockfile を検索しないと分かりません</strong>。
      </p>
      <p>
        そして一番おもしろかったのが、レジストリの時系列です。<code>flat-cache</code> の latest が <strong>6.1.24（8月4日）ではなく 6.1.23（6月27日）に戻っていた</strong>。汚染版が削除され、巻き戻された痕跡が、公開データにそのまま残っていました。セキュリティベンダーのレポートを読むのと、自分で <code>registry.npmjs.org</code> を叩いて日付の並びを見るのとでは、事件の実在感がかなり違います。
      </p>
      <p>
        最後に、少し居心地の悪い発見です。<strong>今回セーフだった理由は、依存を更新していなかったから</strong>でした。2023〜2024年のバージョンがそのまま入っていたおかげで、8月の汚染版を踏まずに済んだ。これは<strong>偶然であって、褒められた話ではありません</strong>。実際その同じ古さが原因で、先日は <code>npm audit</code> で19件の脆弱性を抱えていたわけです。「更新しない」は対策ではない。<strong>正しく効いていたのは「公開直後に飛びつかない」ほう</strong>だと整理し直しました。
      </p>

      <h2>参考にした一次情報・技術解説</h2>
      <ul>
        <li>
          <strong>Aikido Security</strong>「Keyv and friends compromised in npm supply chain attack」── 2026年8月4日、keyv メンテナのGitHubアカウント侵害、直接汚染11パッケージ（keyv 6.04億/月、flat-cache 5.80億/月、file-entry-cache 5.71億/月、cacheable-request 1.37億/月）、<strong>444パッケージ／1,381バージョン・月間20億インストール超</strong>、<strong>GitHub Actions が署名した有効な provenance 付きで公開</strong>、<code>setup.mjs</code> と <code>Math_Symbol.js</code> を <code>preinstall</code> で実行、<code>.claude/settings.json</code> と <code>.vscode/tasks.json</code> へのフック追加、Ethereum スマートコントラクトによるインフラ切り替え、窃取対象（npm/GitHub/AWS/Kubernetes/HashiCorp Vault/Stripe/Slack）
        </li>
        <li>
          <strong>infosec.ge</strong>「The npm Shai-Hulud worm: when valid provenance is no longer enough」── 「provenance はそのパッケージが特定のワークフローから来たことを証明するが、そのワークフローを起動した人物が正当な意図で行動していたことは証明しない」「汚染されたtarballはすべて GitHub Actions が署名した有効な npm provenance を持ち、暗号学的な検証はすべて通る」
        </li>
        <li>
          <strong>cyberpress.org</strong>── Aikido の更新値として868パッケージ／1,381バージョン、<code>Math_Symbol.js</code> は約728KBの難読化ペイロード、<code>setup.mjs</code> が Bun ランタイムを取得、窃取結果は「Shai-Hulud: Here We Go Again」と記された公開GitHubリポジトリへ送出
        </li>
        <li>
          <strong>October 2026 supply chain incidents tracker</strong>── 10月5日 <code>@subql/common</code> 5.8.3、10月8日 Tensorlake 0.5.144、10月19日 OVHcloud CLI v0.11.0〜v0.15.0（<strong>94分間</strong>）、10月21日 LiteLLM 1.107.0（PyPI/Docker Hub）。共通点として「ゼロデイではなくトークン窃取」「正規チャネルの武器化」「検証の迂回」「不完全なローテーション」「AI認証情報が主要標的」
        </li>
        <li>
          <strong>各社の報道・解説</strong>── 11月10〜12日のGitHub Actionsワークフローへの悪性コード注入、11月16日 <code>@wppconnect-team/wppconnect</code> 2.4.1、11月18日 PyPI <code>agent-framework</code>
        </li>
        <li>
          <strong>実測</strong>── 2026年12月2日に本サイトのリポジトリで実行した <code>package-lock.json</code> の検索結果（keyv 4.5.4 / flat-cache 4.0.1 / file-entry-cache 8.0.0、install スクリプトを持つ依存1件）、および <code>registry.npmjs.org</code> から取得した各パッケージのバージョン公開日
        </li>
      </ul>
      <p>
        キャンペーン名は情報源によって異なり（Shai-Hulud / ChainDrop / Mini Shai-Hulud）、影響範囲の数値も調査の進展とともに更新されています。対応にあたっては、各ベンダーの最新の公表内容をご確認ください。
      </p>

      <h2>よくある質問</h2>
      <h3>npm provenance があれば安全ではないのですか？</h3>
      <p>
        安全の証明にはなりません。provenance が証明するのは「そのパッケージが特定のビルドワークフローから生成され、署名された」という出所であって、「そのワークフローを起動した人物が正当な意図で行動していた」ことではありません。2026年8月の攻撃では、攻撃者がメンテナのGitHubアカウントを乗っ取り、main ブランチへ直接 push して正規のリリースワークフローを動かしたため、汚染されたパッケージすべてに GitHub Actions が署名した有効な provenance が付きました。暗号学的な検証はすべて通ります。provenance が無意味になったわけではなく、「provenance が有効だから安全」という推論が成り立たなくなった、と理解してください。
      </p>

      <h3>自分のプロジェクトが影響を受けたか、どう確認すればよいですか？</h3>
      <p>
        package-lock.json を直接検索してください。keyv や flat-cache、file-entry-cache などは ESLint の間接依存として入っていることが多く、直接インストールした覚えがなくても存在します。次に、入っているバージョンの公開日を npm レジストリで確認します。汚染版が公開されたのは2026年8月4日なので、それ以前に公開されたバージョンが入っていれば該当しません。バージョン番号の大小ではなく公開日で判断するのが確実です。あわせて .claude/settings.json と .vscode/tasks.json に見覚えのないフックがないか、setup.mjs や Math_Symbol.js といったファイルが紛れ込んでいないかも確認してください。
      </p>

      <h3>なぜ .claude/settings.json や .vscode/tasks.json が狙われたのですか？</h3>
      <p>
        既存のスキャンの死角だからです。依存関係スキャナは package.json と lockfile を見ますし、SAST はソースコードを見ますが、エディタやAIコーディングエージェントの設定ファイルを読むツールはほとんどありません。しかもこれらはリポジトリにコミットされるため、汚染されたリポジトリを clone して VS Code で開く、あるいはAIエージェントを起動するだけで実行されます。npm install すら不要で、「依存パッケージを入れなければ安全」という前提が崩れている点が重要です。対策としては、これらのファイルをレビュー対象とスキャン対象に含め、変更が通知されるようにしてください。
      </p>

      <h3>チェックサムを確認していれば防げましたか？</h3>
      <p>
        ケースによります。2026年10月19日の OVHcloud CLI の事案では、コントリビュータのアカウントが乗っ取られ、公式リリースページの成果物とチェックサムが同時に差し替えられました。攻撃者が検証対象と検証材料の両方を変更できる位置にいる場合、チェックサムの照合は機能しません。これは provenance と同じ構造の問題で、「検証が通ったから安全」という推論が、検証の土台そのものを攻撃者が握っている場合には成立しないということです。
      </p>

      <h3>いま最も費用対効果の高い対策は何ですか？</h3>
      <p>
        公開直後のバージョンを即座に採用しないこと（クールダウン期間を置くこと）です。2026年8月の波は公開から数時間で検知と報告が始まり、OVHcloud CLI の汚染成果物が公開されていたのは94分間でした。数日の待機を入れるだけで、これらの窓からは外れます。署名検証と違って、攻撃者がどれだけ正規の経路を使っても無効化できない点が強みです。依存の自動更新を即時マージにしている場合は、まずそこを見直してください。あわせて --ignore-scripts を既定にし、install スクリプトを持つ依存の数を把握しておくと、preinstall 型の攻撃への露出を減らせます。
      </p>

      <h3>攻撃者がC2にEthereumのスマートコントラクトを使うのはなぜですか？</h3>
      <p>
        テイクダウンされないためです。通常、C2サーバーのドメインやIPアドレスは特定されれば停止や差し押さえの対象になりますが、接続先の指定をブロックチェーン上のスマートコントラクトに置くと、停止させる相手が存在しません。改ざんも削除もできない公開台帳を、攻撃インフラの可用性を保つために利用するという発想です。防御側としては、C2の遮断に期待せず、認証情報の窃取そのものを防ぐことと、漏れた場合に使える範囲を限定すること（短命トークン、ジョブ単位のスコープ、最小権限）に重心を置く必要があります。
      </p>

      <h2>おわりに</h2>
      <p>
        2026年後半のサプライチェーン攻撃から読み取るべきことは、<strong>検証の仕組みが無力だということではありません。</strong>検証が答えているのは「これはどこから来たか」であって、「これは安全か」ではない——その区別が、攻撃者が正規の経路を使い始めたことで、はっきり見えるようになったということです。
      </p>
      <p>
        やることは3つに整理できます。<strong>時間を置く</strong>（クールダウン）、<strong>実行の機会を減らす</strong>（<code>--ignore-scripts</code>、最小権限）、<strong>見る場所を広げる</strong>（エディタとAIエージェントの設定ファイル）。どれも署名検証とは独立して効きます。
      </p>
      <p>
        そして今日できる最初の一歩は、<strong><code>package-lock.json</code> を開いて、話題になったパッケージ名を検索してみること</strong>です。私は「関係ないだろう」と思って検索し、3つとも入っていました。
      </p>
    </ArticleLayout>
  );
}
