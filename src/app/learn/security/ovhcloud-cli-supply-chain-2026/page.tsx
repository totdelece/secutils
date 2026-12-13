import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "ovhcloud-cli-supply-chain-2026")!;

export default function Page() {
  return (
    <ArticleLayout article={article} faqInBody>
      <p>
        2026年10月19日、OVHcloud の公式CLIツール <strong>ovhcloud-cli</strong> の GitHub リリース成果物が差し替えられ、情報窃取型マルウェアが配布されました。公開されていた時間は<strong>94分</strong>、ダウンロードはおよそ<strong>250件</strong>です。
      </p>
      <p>
        この事案には、覚えておく価値のある特徴が3つあります。
      </p>
      <ul>
        <li>
          <strong>公式が公開していた <code>checksums.txt</code> も、同時に差し替えられていた</strong>
        </li>
        <li>
          それでも<strong>見つかった。</strong>ある利用者が<strong>自分のCIにSHA-256をピン留めしていた</strong>から
        </li>
        <li>
          侵入の起点は、<strong>約1年前にインストールされた悪性のVS Code拡張</strong>だった
        </li>
      </ul>
      <p>
        最初の2点は、一見矛盾して見えます。<strong>「ハッシュ検証は破られた」のに「ハッシュ検証が検知した」。</strong>この違いこそが、この記事で一番持ち帰ってほしいポイントです。
      </p>

      <h2>結論：ハッシュを「どこに置くか」で結果が変わった</h2>
      <table>
        <thead>
          <tr><th></th><th>内容</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>対象</strong></td>
            <td>ovhcloud-cli <strong>v0.11.0 〜 v0.15.0</strong> のリリースバイナリ（全プラットフォーム）</td>
          </tr>
          <tr>
            <td><strong>公開時間</strong></td>
            <td>2026年10月19日 <strong>14:47〜16:21（UTC+2）＝94分</strong></td>
          </tr>
          <tr>
            <td><strong>ダウンロード</strong></td>
            <td>約250件</td>
          </tr>
          <tr>
            <td><strong>侵害された範囲</strong></td>
            <td><strong>ソースコードとビルドパイプラインは無事。</strong>公開済みのリリース成果物だけが差し替えられた</td>
          </tr>
          <tr>
            <td><strong>起点</strong></td>
            <td>開発者のGitHubアカウント乗っ取り。さらに遡ると<strong>2025年10月20日にインストールされた悪性VS Code拡張</strong>（GlassWorm キャンペーン）</td>
          </tr>
          <tr>
            <td><strong>検知</strong></td>
            <td>利用者のCIが<strong>自前でピン留めしていたSHA-256の不一致</strong>に気づいた</td>
          </tr>
          <tr>
            <td><strong>対応版</strong></td>
            <td><strong>v0.16.0</strong>（署名付きタグで再公開）</td>
          </tr>
        </tbody>
      </table>

      <h2>時系列：1年がかりの連鎖</h2>
      <table>
        <thead>
          <tr><th>日時</th><th>できごと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>2025年10月20日</strong></td>
            <td>開発者が悪性のVS Code拡張 <code>color-picker-universal 2.8.91</code> をインストール（<strong>GlassWorm</strong> キャンペーン関連）</td>
          </tr>
          <tr>
            <td>2026年3月</td>
            <td>その開発者の個人リポジトリが改ざんされる</td>
          </tr>
          <tr>
            <td><strong>10月19日 14:47</strong></td>
            <td>v0.15.0 の macOS（Darwin）バイナリが差し替えられる</td>
          </tr>
          <tr>
            <td>10月19日 14:57</td>
            <td>v0.15.0 の<strong>全バイナリと <code>checksums.txt</code></strong> が差し替えられる</td>
          </tr>
          <tr>
            <td>10月19日 15:30</td>
            <td><strong>v0.11.0 〜 v0.14.0</strong> まで遡って差し替えられる</td>
          </tr>
          <tr>
            <td><strong>10月19日 15:50</strong></td>
            <td><strong>利用者が public issue #300 で差し替えを報告</strong></td>
          </tr>
          <tr>
            <td>10月19日 15:57</td>
            <td>OVHcloud が調査開始</td>
          </tr>
          <tr>
            <td>10月19日 16:21</td>
            <td>悪性バイナリを削除（<strong>ここで窓が閉じる</strong>）</td>
          </tr>
          <tr>
            <td>10月19日 18:52</td>
            <td>X で公表</td>
          </tr>
          <tr>
            <td>10月19日 19:16</td>
            <td>クリーンな <strong>v0.16.0</strong> を署名付きタグで公開</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>侵入から悪用まで約1年あいています。</strong>開発者の端末が2025年10月に侵害され、2026年3月に個人リポジトリが触られ、10月に公式CLIのリリースが差し替えられた。<strong>「拡張を1つ入れた」ことの影響が、1年後に会社の公式配布物へ到達している</strong>わけです。
      </p>
      <p>
        一方、<strong>検知から封じ込めまでは31分</strong>（15:50の報告 → 16:21の削除）、公表まで約3時間、クリーン版の提供まで約4.5時間。対応の速さは特筆に値します。
      </p>

      <h2>核心：checksums.txt も差し替えられていた</h2>
      <p>
        14:57 の時点で、攻撃者は<strong>バイナリと <code>checksums.txt</code> を両方</strong>差し替えています。つまり——
      </p>
      <ul>
        <li>公式サイトからバイナリをダウンロードする</li>
        <li>同じリリースページの <code>checksums.txt</code> と照合する</li>
        <li><strong>一致する</strong></li>
      </ul>
      <p>
        この手順を踏んでも、気づけません。<strong>検証する値と検証される値が、同じ場所に置かれていたから</strong>です。攻撃者がその場所に書き込める時点で、照合は意味を失います。
      </p>
      <p>
        これは先に扱った npm の事案（署名が有効なまま汚染された）と<strong>同じ構造の問題</strong>です。
      </p>
      <p>
        → <Link href="/learn/security/supply-chain-2026-provenance">サプライチェーン攻撃2026後半 - 署名も来歴も「有効」なまま汚染された</Link>
      </p>

      <h3>それでも、ハッシュで見つかった</h3>
      <p>
        公表されている経緯によれば、この攻撃に最初に気づいたのは<strong>ある利用者のCIパイプライン</strong>でした。
      </p>
      <p>
        その利用者は、<strong><code>ovhcloud-cli_Linux_arm64.tar.gz</code> の SHA-256 を、自分のリポジトリにピン留めしていました。</strong>10月19日にそのハッシュが変わり、CIが落ちた。そこから差し替えが発覚しています。
      </p>
      <p>
        <strong>同じ「ハッシュ検証」でも、結果が正反対になりました。</strong>違いは1点だけです。
      </p>
      <table>
        <thead>
          <tr>
            <th>やり方</th>
            <th>期待値の置き場所</th>
            <th>今回の結果</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>配布元の <code>checksums.txt</code> と照合する</td>
            <td><strong>攻撃者が書き換えられる場所</strong></td>
            <td><strong>通ってしまう</strong></td>
          </tr>
          <tr>
            <td>自分のリポジトリにSHA-256をピン留めする</td>
            <td><strong>攻撃者が届かない場所</strong></td>
            <td><strong>検知できた</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>ハッシュ検証そのものが無力なのではなく、期待値を相手に預けていたことが問題だった</strong>——これがこの事案の最も実務的な教訓です。
      </p>
      <p>
        なお、この「期待値を自分側に持つ」という発想は、Webフロントエンドの <strong>SRI（Subresource Integrity）</strong>と同じ考え方です。外部CDNのスクリプトを読み込むとき、期待するハッシュを<strong>自分のHTMLに書いておく</strong>。CDN側が差し替えられても、ブラウザが拒否します。{" "}
        <Link href="/tools/sri-hash">SRI Hash Generator</Link>{" "}
        で生成でき、考え方は{" "}
        <Link href="/learn/security/http-security-headers">HTTPセキュリティヘッダー詳解</Link>{" "}
        でも触れています。
      </p>

      <h2>何を盗まれたのか</h2>
      <p>
        差し替えられたバイナリは、起動すると情報窃取を行いました。収集対象は広範囲です。
      </p>
      <table>
        <thead>
          <tr><th>カテゴリ</th><th>対象</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>クラウド</td>
            <td>AWS（S3含む）、Google Cloud、Azure の認証情報と設定、DigitalOcean の <code>doctl</code> 設定</td>
          </tr>
          <tr>
            <td>インフラ</td>
            <td>Kubernetes / Docker の設定、Terraform の認証情報、SSH鍵、<code>.netrc</code>、npm の設定、グローバルの git config</td>
          </tr>
          <tr>
            <td><strong>AIアシスタント</strong></td>
            <td><strong>VS Code・Cursor・Continue・Sourcegraph Cody・OpenCode のローカルDB、Hermes エージェントのセッション、Claude エージェントの設定・データディレクトリ</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        ここでも<strong>AI開発ツールが明確な収集対象</strong>になっています。LiteLLM の事案（<code>ai_devtools</code> モジュール）、8月のnpmワーム（<code>.claude/settings.json</code> への永続化）と合わせて、<strong>2026年後半の攻撃に共通する特徴</strong>です。
      </p>
      <p>
        → <Link href="/learn/security/litellm-supply-chain-2026">LiteLLM 1.107.0 汚染事件の全容</Link>
      </p>

      <h3>送出の仕組み：Solana で接続先を解決する</h3>
      <p>
        収集したデータは、<code>envchecker-</code> + 9〜10桁の数字という名前の一時フォルダにコピーされ、アーカイブ化されて送出されました。
      </p>
      <p>
        特徴的なのが<strong>送出先の決め方</strong>です。マルウェアは<strong>Solana の RPC を呼び出して接続先サーバーを解決</strong>していました。
      </p>
      <p>
        これは8月のnpmワームが<strong>Ethereum のスマートコントラクト</strong>でC2インフラを切り替えていたのと同じ発想です。<strong>ブロックチェーンをC2の名前解決層として使う手法が、複数のキャンペーンで定着しつつあります。</strong>ドメインやIPと違い、テイクダウンの対象が存在しません。
      </p>

      <h2>起点：GlassWorm と VS Code 拡張</h2>
      <p>
        開発者のGitHubアカウントがどう乗っ取られたのか。報告によれば、<strong>悪性のVS Code拡張 <code>color-picker-universal 2.8.91</code></strong> が起点で、これは <strong>GlassWorm</strong> と呼ばれるキャンペーンに紐づいています。
      </p>
      <p>
        GlassWorm は、<strong>VS Code 拡張のエコシステムを標的にした自己増殖型のワーム</strong>として2025年10月に確認されたものです。Open VSX 上の多数の拡張がこのキャンペーンに関連して報告されており、偽の拡張（著名な拡張のクローンやなりすまし）を通じて感染を広げます。C2の解決に<strong>Solana ブロックチェーン</strong>を使う点も共通しています。
      </p>
      <p>
        つまり、OVHcloud CLI の事案は<strong>単発の攻撃ではなく、より大きなキャンペーンの出口の1つ</strong>でした。
      </p>
      <p>
        <strong>開発者の端末が、組織の配布物の安全性を決めている。</strong>エディタの拡張機能は、ソースコード・認証情報・ターミナルに触れられる位置にあります。<strong>拡張機能の追加は、依存パッケージの追加と同じ重みで考える必要があります。</strong>
      </p>

      <h2>IoC（侵害指標）</h2>
      <p>
        防御・調査目的で使ってください。IPとドメインは誤アクセスを避けるため無害化表記にしています。
      </p>

      <h3>悪性バイナリのMD5</h3>
      <table>
        <thead>
          <tr><th>プラットフォーム</th><th>MD5</th></tr>
        </thead>
        <tbody>
          <tr><td>Darwin arm64</td><td><code>6f2f086239f3d88eb2750e871901927d</code></td></tr>
          <tr><td>Darwin x86_64</td><td><code>347e65eb7f2d78d1c6872690272a6cc3</code></td></tr>
          <tr><td>Linux arm64</td><td><code>01f57206d37c28cf711677f612052913</code></td></tr>
          <tr><td>Linux x86_64</td><td><code>301bff0b51980b9e76c93633e7cfd3bd</code></td></tr>
          <tr><td>Windows x86_64（<code>ovhcloud.exe</code>）</td><td><code>6a3cf153338c416169cda2fe704c8848</code></td></tr>
        </tbody>
      </table>

      <h3>ホスト上の痕跡</h3>
      <ul>
        <li>一時フォルダ：<strong><code>envchecker-</code> + 9〜10桁の数字</strong>（例：<code>envchecker-1234567890</code>）</li>
        <li>対象バイナリの入手日時が <strong>2026年10月19日 14:47〜16:21（UTC+2）</strong>の範囲にある</li>
      </ul>

      <h3>ネットワーク</h3>
      <table>
        <thead>
          <tr><th>種別</th><th>値</th></tr>
        </thead>
        <tbody>
          <tr><td>送出先</td><td><code>45.32.148[.]174:443</code></td></tr>
          <tr>
            <td>Solana RPC エンドポイント<br />（C2解決に使用）</td>
            <td>
              <code>solana.drpc[.]org</code>、<code>solana-rpc.publicnode[.]com</code>、<code>solana.api.pocket[.]network</code>、<code>api.mainnet-beta.solana[.]com</code>、<code>solana.api.onfinality[.]io/public</code>
            </td>
          </tr>
          <tr><td>Solana ウォレット</td><td><code>BHaDaVbdCYFNaKZGn7yLXFneWoJHZgLiBYkHxVrjyALF</code></td></tr>
        </tbody>
      </table>
      <p>
        <strong>開発端末やCIから Solana の RPC エンドポイントへの通信があれば、まず不自然</strong>です。暗号資産関連の業務がないのに、これらのホストへの名前解決が出ていないか確認する価値があります。
      </p>
      <p>
        公式アドバイザリは <strong>GHSA-862f-55f5-vmvw</strong> です。最新のIoCはそちらを確認してください。
      </p>

      <h2>確認手順</h2>

      <h3>1. 入手時期とバージョン</h3>
      <pre><code>{`# どこから入れたか・いつ入れたか
which ovhcloud
ls -l --time-style=full-iso "$(which ovhcloud)"

ovhcloud --version`}</code></pre>
      <p>
        <strong>v0.11.0〜v0.15.0 を、2026年10月19日に入手している場合は要確認</strong>です。それ以外の日に入手したものは対象外になります。
      </p>

      <h3>2. ハッシュを照合する</h3>
      <pre><code>{`# Linux / macOS
md5sum "$(which ovhcloud)"

# PowerShell
Get-FileHash .\\ovhcloud.exe -Algorithm MD5`}</code></pre>
      <p>
        上のMD5表と一致したら、<strong>その端末は侵害されたものとして扱ってください</strong>。
      </p>

      <h3>3. 実行痕跡</h3>
      <pre><code>{`# Linux / macOS
ls -ld /tmp/envchecker-* 2>/dev/null
find / -maxdepth 4 -name "envchecker-*" -type d 2>/dev/null

# PowerShell
Get-ChildItem $env:TEMP -Directory -Filter "envchecker-*"`}</code></pre>
      <p>
        <strong><code>envchecker-</code> フォルダがあれば、バイナリが実行され、収集が行われたことを示します。</strong>
      </p>

      <h3>4. 通信ログ</h3>
      <p>
        2026年10月19日以降について、<code>45.32.148.174</code> への通信と、上記 Solana RPC ホストへの名前解決を検索してください。
      </p>

      <h2>該当した場合：ローテーションには順序がある</h2>
      <p>
        <strong>バイナリを消して v0.16.0 に上げるだけでは終わりません。</strong>開発端末から広範囲の認証情報が収集されているためです。
      </p>
      <p>
        公開されている対応手順では、<strong>失効の順序</strong>が重要だとされています。むやみに手を付けると、攻撃者が先に次の権限へ移る余地を残すためです。
      </p>
      <ol>
        <li><strong>IdP のセッションと OAuth 付与</strong>（すべての土台）</li>
        <li><strong>コードホスティングのトークンとSSH鍵</strong>（リポジトリ／リリースの改ざんを止める）</li>
        <li><strong>対象ツール自体の認証情報</strong>（今回なら OVHcloud）</li>
        <li><strong>クラウド／Kubernetes のアクセス</strong></li>
        <li><strong>パッケージレジストリのトークン</strong>（連鎖的なサプライチェーン事故を防ぐ）</li>
        <li><strong>CI/CD とシークレットマネージャの認証情報</strong></li>
      </ol>
      <p>
        そして最も見落とされやすい点が明記されています。
      </p>
      <blockquote>
        <p>
          <strong>パスワードではなくセッションを失効させること。</strong>有効なリフレッシュトークンを残したままのパスワードリセットは、誰も追い出さない
        </p>
      </blockquote>
      <p>
        時間軸での目安は、<strong>いますぐ</strong>端末をネットワークから隔離して影響範囲を記録、<strong>数時間以内</strong>にクリーンな端末から失効作業とログの保全、<strong>24時間以内</strong>に端末の再構築、<strong>1週間以内</strong>に時系列の文書化と通知要否の判断、とされています。
      </p>
      <p>
        個人データが関わる場合の報告義務の判断は{" "}
        <Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>{" "}
        を参照してください。<strong>不正アクセスは件数に関係なく報告対象</strong>（施行規則7条3号）になり得ます。対応全体の流れは{" "}
        <Link href="/learn/security/incident-response-guide">セキュリティインシデント対応手順</Link>{" "}
        にまとめています。
      </p>

      <h2>この事案から持ち帰るべきこと</h2>

      <h3>① 期待値は自分側に置く</h3>
      <p>
        配布元の <code>checksums.txt</code> を信じる検証は、配布元が侵害された瞬間に無効になります。<strong>自分のリポジトリにSHA-256をピン留めし、不一致でCIを落とす。</strong>今回これが唯一の検知手段として機能しました。
      </p>
      <pre><code>{`# 例：期待値を自分のリポジトリに置いて検証する
echo "<検証済みSHA-256>  ovhcloud-cli_Linux_x86_64.tar.gz" > checksums.pinned
sha256sum -c checksums.pinned || exit 1`}</code></pre>
      <p>
        ビルド来歴（attestation）を使う場合も、<strong>発行元が侵害されていないこと</strong>が前提になります。<strong>複数の独立した経路で確認する</strong>のが本筋です。
      </p>

      <h3>② リリース成果物は「後から書き換えられる」</h3>
      <p>
        今回、<strong>ソースコードもビルドパイプラインも無事</strong>でした。攻撃者が触ったのは<strong>既に公開済みのリリース成果物</strong>だけです。
      </p>
      <p>
        「タグを打った時点のソースは正しい」ことと、「いまダウンロードできるバイナリが正しい」ことは別です。OVHcloud は対応として<strong>組織全体で immutable releases（成果物の変更不可設定）を有効化</strong>し、署名付きタグで再公開しています。<strong>配布側であれば、まずこの設定を確認する価値があります。</strong>
      </p>

      <h3>③ エディタ拡張は依存パッケージと同じ重みで扱う</h3>
      <p>
        起点は1年前のVS Code拡張でした。拡張機能は<strong>ソースコード、認証情報、ターミナル、そしてAIアシスタントの設定</strong>に触れられる位置にあります。
      </p>
      <ul>
        <li>拡張を入れる前に<strong>発行元と実績を確認する</strong></li>
        <li><strong>使っていない拡張を消す</strong>（攻撃面の削減として即効性がある）</li>
        <li>自動更新される拡張がある以上、<strong>一度安全でも、ずっと安全とは限らない</strong></li>
      </ul>

      <h3>④ 窓は短い。だから「即時更新」は両刃</h3>
      <p>
        汚染は94分間でした。<strong>数日のクールダウンを置く運用なら、そもそも当たりません。</strong>一方で、リリース直後に自動で取り込む運用は、この94分を踏みにいく可能性があります。
      </p>

      <h2>チェックリスト</h2>
      <ul>
        <li>☐ ovhcloud-cli を<strong>2026年10月19日に入手していないか</strong>確認した</li>
        <li>☐ バイナリのMD5を、公表されている5つの値と照合した</li>
        <li>☐ <code>envchecker-*</code> フォルダの有無を確認した</li>
        <li>☐ <code>45.32.148.174</code> と Solana RPC ホストへの通信をログ検索した</li>
        <li>☐ 該当した場合、<strong>順序どおりに</strong>（IdP → コードホスティング → サービス → クラウド → レジストリ → CI/CD）失効した</li>
        <li>☐ 該当した場合、<strong>パスワードだけでなくセッションを失効</strong>させた</li>
        <li>☐ 外部バイナリの<strong>SHA-256を自分のリポジトリにピン留め</strong>している（配布元のchecksumsだけに頼っていない）</li>
        <li>☐ 自組織が配布側なら、<strong>immutable releases</strong> を有効にしている</li>
        <li>☐ エディタの拡張機能を棚卸しし、<strong>使っていないものを削除</strong>した</li>
        <li>☐ 外部ツールの採用に<strong>クールダウン期間</strong>がある</li>
      </ul>

      <h2>実体験：自分は「配布元のハッシュ」で満足していた</h2>
      <p>
        この事案を読んで、自分の習慣が中途半端だったと分かりました。私はツールをダウンロードするとき、<strong>配布ページにハッシュが書いてあれば照合して、無ければ諦める</strong>という運用でした。照合して一致すれば安心していたわけです。
      </p>
      <p>
        <strong>今回はそれで通ってしまいます。</strong>14:57 以降は、バイナリと <code>checksums.txt</code> の両方が差し替えられていたので、照合は一致します。<strong>「検証した」という行為だけが残って、検証の意味は消えている</strong>状態でした。
      </p>
      <p>
        一方で、<strong>検知したのは同じハッシュ検証</strong>です。違いは、期待値を自分のリポジトリに持っていたかどうかだけ。<strong>同じ技術が、置き場所ひとつで有効にも無効にもなる</strong>——これは今回いちばん効いた気づきでした。
      </p>
      <p>
        考えてみると、本サイトで提供している{" "}
        <Link href="/tools/sri-hash">SRI Hash Generator</Link>{" "}
        は、まさにこの「期待値を自分のHTMLに書いておく」ための道具です。外部CDNのスクリプトに対してはその発想を実践していたのに、<strong>自分がダウンロードするバイナリには同じ発想を適用していませんでした</strong>。ツールを作っておきながら、考え方を横展開できていなかったわけです。
      </p>
      <p>
        もう1つ、起点が<strong>1年前のVS Code拡張</strong>だったことも重く受け止めました。私も拡張はそれなりに入れています。「入れた時点では問題なかった」拡張が、自動更新で後から悪性化する経路がある以上、<strong>入れっぱなしは棚卸しの対象</strong>です。これは npm の依存に対してやっていることと同じはずなのに、エディタの拡張は「自分の道具」という感覚で管理対象から外れていました。
      </p>
      <p>
        なお本サイトは OVHcloud を利用しておらず、ovhcloud-cli も使っていないため、今回の直接的な影響はありません。
      </p>

      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>OVHcloud 公式セキュリティアドバイザリ GHSA-862f-55f5-vmvw</strong>（<code>github.com/ovh/ovhcloud-cli</code>）── 影響バージョン v0.11.0〜v0.15.0、時系列（14:47 Darwin v0.15.0 → 14:57 v0.15.0全体 → 15:30 v0.11.0〜v0.14.0 → 15:50 利用者からの報告 → 15:57 調査開始 → 16:21 削除 → 19:16 v0.16.0公開、いずれも UTC+2）、悪性バイナリのMD5 5件、窃取対象、IoC（<code>45.32.148[.]174:443</code>、Solana RPC エンドポイント群、Solana ウォレット、<code>{"envchecker-[0-9]{9,10}"}</code>）、推奨対応
        </li>
        <li>
          <strong>Red Team Partners</strong>「Five OVHcloud CLI releases turned into stealers for 94 minutes. A pinned hash caught it.」── 94分の窓と約250件のダウンロード、<strong>利用者のCIが <code>ovhcloud-cli_Linux_arm64.tar.gz</code> のSHA-256をピン留めしていて検知した経緯</strong>、起点となった悪性VS Code拡張 <code>color-picker-universal 2.8.91</code>（2025年10月20日インストール）と GlassWorm キャンペーンとの関連、2026年3月の個人リポジトリ改ざん、窃取対象（クラウド・インフラ・AIアシスタント）、Solana RPC によるC2解決、OVHcloud の対応（immutable releases の組織全体有効化、署名付きタグでの再公開）
        </li>
        <li>
          <strong>ユーザー向けプレイブック（msbiro.net）</strong>── 失効の優先順序（IdPセッションとOAuth付与 → コードホスティングのトークンとSSH鍵 → サービス認証情報 → クラウド/Kubernetes → パッケージレジストリ → CI/CDとシークレットマネージャ）、「パスワードではなくセッションを失効させる」、時間軸での対応目安、検証のベストプラクティス（再現可能ビルド、attestation、独立した経路、SHA-256のピン留め）
        </li>
        <li>
          <strong>GlassWorm キャンペーンに関する各社の報告</strong>── VS Code / Open VSX 拡張を標的とする自己増殖型ワーム、2025年10月に確認、Solana ブロックチェーンによるC2解決、多数の偽装・クローン拡張
        </li>
      </ul>
      <p>
        IoC は防御・調査目的での利用を想定しています。本記事に攻撃の実証コードは含めていません。最新の情報は公式アドバイザリをご確認ください。
      </p>

      <h2>よくある質問</h2>
      <h3>ovhcloud-cli のどのバージョンが危険ですか？</h3>
      <p>
        v0.11.0 から v0.15.0 のリリースバイナリが対象ですが、重要なのはバージョンではなく入手時期です。差し替えが行われていたのは2026年10月19日の14:47〜16:21（UTC+2）の94分間だけで、この時間帯に GitHub リリースからダウンロードしたものが該当します。同じバージョン番号でも、それ以前に入手したものは正規のバイナリです。対応版は同日19:16に署名付きタグで公開された v0.16.0 です。
      </p>

      <h3>公式のチェックサムと一致したのに危険なのですか？</h3>
      <p>
        この事案では、攻撃者がバイナリと同時に checksums.txt も差し替えていました。したがってリリースページのチェックサムと照合しても一致してしまい、検証として機能しません。検証する値と検証される値が同じ場所に置かれていて、攻撃者がその場所に書き込めたためです。一方で、自分のリポジトリにSHA-256をピン留めしていた利用者のCIは不一致を検知し、これが発覚のきっかけになりました。期待値を攻撃者の手が届かない場所に置くことが重要です。
      </p>

      <h3>自分の端末が影響を受けたか、どう確認すればよいですか？</h3>
      <p>
        まずバイナリのMD5を計算し、公表されている5つの値（Darwin arm64: 6f2f086239f3d88eb2750e871901927d、Darwin x86_64: 347e65eb7f2d78d1c6872690272a6cc3、Linux arm64: 01f57206d37c28cf711677f612052913、Linux x86_64: 301bff0b51980b9e76c93633e7cfd3bd、Windows: 6a3cf153338c416169cda2fe704c8848）と照合してください。次に一時ディレクトリに envchecker- で始まり9〜10桁の数字が続くフォルダがないか確認します。これがあれば実行され収集が行われた証拠です。あわせて 45.32.148.174 への通信と、Solana RPC エンドポイントへの名前解決をログ検索してください。
      </p>

      <h3>何が盗まれた可能性がありますか？</h3>
      <p>
        AWS（S3を含む）・Google Cloud・Azure の認証情報と設定、DigitalOcean の doctl 設定、Kubernetes と Docker の設定、Terraform の認証情報、SSH鍵、.netrc、npm の設定、グローバルの git config です。さらに VS Code・Cursor・Continue・Sourcegraph Cody・OpenCode のローカルデータベース、Hermes エージェントのセッション、Claude エージェントの設定とデータディレクトリといったAIアシスタント関連も対象でした。該当した場合は、これらすべてをローテーション対象として扱ってください。
      </p>

      <h3>どういう順番で認証情報を失効させるべきですか？</h3>
      <p>
        公開されている対応手順では、IDプロバイダのセッションとOAuth付与、コードホスティングのトークンとSSH鍵、対象サービス自体の認証情報、クラウドとKubernetesのアクセス、パッケージレジストリのトークン、CI/CDとシークレットマネージャの認証情報、という順序が推奨されています。土台となるものから順に塞ぐ考え方です。重要な注意点として、パスワードのリセットだけでは不十分で、有効なリフレッシュトークンが残っていればセッションは維持されます。セッションそのものを失効させてください。
      </p>

      <h3>なぜ1年も前のVS Code拡張が関係しているのですか？</h3>
      <p>
        報告によれば、開発者が2025年10月20日に悪性のVS Code拡張 color-picker-universal 2.8.91 をインストールしたことが起点とされ、これは GlassWorm と呼ばれるキャンペーンに紐づいています。2026年3月にはその開発者の個人リポジトリが改ざんされ、10月に公式CLIのリリース成果物の差し替えへ至りました。エディタの拡張機能はソースコード・認証情報・ターミナル・AIアシスタントの設定に触れられる位置にあるため、依存パッケージと同じ重みで管理する必要があります。使っていない拡張を削除するだけでも攻撃面を減らせます。
      </p>

      <h2>おわりに</h2>
      <p>
        この事案の一文でのまとめは、<strong>「ハッシュ検証は破られ、そしてハッシュ検証が見つけた」</strong>です。矛盾ではありません。<strong>期待値をどこに置いていたかの違い</strong>が、そのまま結果の違いになりました。
      </p>
      <p>
        配布元の <code>checksums.txt</code> と照合する運用は、配布元が侵害された瞬間に意味を失います。自分のリポジトリにSHA-256をピン留めしておく運用は、相手が侵害されても生き残ります。<strong>同じ作業量で、後者のほうが強い。</strong>
      </p>
      <p>
        今日やるなら、<strong>CIで取得している外部バイナリを1つ選んで、そのSHA-256を自分のリポジトリに書き込むこと</strong>から始めてみてください。1つ増やすだけで、次の94分に備えられます。
      </p>
    </ArticleLayout>
  );
}
