import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "qdir-desktopok-supply-chain")!;

export default function Page() {
  return (
    <ArticleLayout article={article} faqInBody>
      <p>
        「公式サイトからダウンロードする」は、マルウェア対策の基本中の基本として語られてきました。2026年11月、<strong>その前提が崩れた事案</strong>が公表されています。
      </p>
      <p>
        Windows向けのフリーソフト <strong>Q-Dir</strong>（4画面のファイラー）と <strong>DesktopOK</strong>（アイコン配置の保存）が、<strong>配布元である SoftwareOK の公式サイト上で改ざん</strong>され、Python製のRAT（遠隔操作マルウェア）を配布していました。
      </p>
      <p>
        この事案には、他のサプライチェーン攻撃と比べても際立った点が3つあります。
      </p>
      <ul>
        <li><strong>既にインストール済みの利用者も、アップデート経由で感染した</strong></li>
        <li><strong>アンインストールしてもRATは残る</strong></li>
        <li><strong>問題が指摘された後に公開された2つのバージョンも、汚染されていた</strong></li>
      </ul>
      <p>
        この記事では、AhnLab ASEC の技術解析をもとに感染の流れを追い、<strong>自分のPCが該当するか10分で確認する手順</strong>までまとめます。
      </p>

      <h2>結論：公式サイトと更新経路の両方が汚染された</h2>
      <table>
        <thead>
          <tr><th></th><th>内容</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>対象</strong></td>
            <td>Q-Dir 12.83.0.0 / 12.84.0.0 / 12.85.0.0、DesktopOK 12.82.0.0 / 12.85.0.0</td>
          </tr>
          <tr>
            <td><strong>配布元</strong></td>
            <td>SoftwareOK <strong>公式サイト</strong>（第三者のミラーや怪しい配布サイトではない）</td>
          </tr>
          <tr>
            <td><strong>感染経路</strong></td>
            <td>新規ダウンロードに加え、<strong>既存インストール済みプログラムのアップデート処理</strong>でも感染</td>
          </tr>
          <tr>
            <td><strong>仕込まれたもの</strong></td>
            <td>Python製RAT（シェルコマンド実行・Pythonコード実行・ファイル送受信・スクリーンショット・システム情報収集）</td>
          </tr>
          <tr>
            <td><strong>見分けられた点</strong></td>
            <td><strong>悪性インストーラは署名なし</strong>、かつ<strong>正規版の約2倍のサイズ</strong></td>
          </tr>
          <tr>
            <td><strong>駆除</strong></td>
            <td><strong>アンインストールではRATは消えない</strong>（別ディレクトリに常駐）</td>
          </tr>
        </tbody>
      </table>

      <h2>時系列：指摘されてからも配布が続いた</h2>
      <p>
        この事案で最も学ぶところが多いのは、技術そのものより<strong>対応の経過</strong>です。
      </p>
      <table>
        <thead>
          <tr><th>日付（2026年）</th><th>できごと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>11月9日</td>
            <td>Microsoft Defender for Endpoint が、Q-Dir が設置したバイナリを検知し始める</td>
          </tr>
          <tr>
            <td>11月12日</td>
            <td>セキュリティ研究者 Bert de Jong 氏（HOB ICT Security）が、<strong>Q-Dir 12.83 のインストーラに Python RAT が含まれる</strong>と公表</td>
          </tr>
          <tr>
            <td>11月14日</td>
            <td>ソフト配布サイト MajorGeeks に、利用者からの感染報告が上がる</td>
          </tr>
          <tr>
            <td><strong>11月16日</strong></td>
            <td>研究者 Aura 氏がさらなる証拠を公表。同じ頃、<strong>開発者は Q-Dir 12.84 を公開し「実際にはウイルスは存在しない」との立場を示した</strong>（Windows Defender の誤検知という説明）</td>
          </tr>
          <tr>
            <td>11月21日</td>
            <td>開発者が Q-Dir 12.85 を公開。<strong>しかし攻撃は継続していた</strong></td>
          </tr>
          <tr>
            <td>11月23日</td>
            <td>Aura 氏が、サプライチェーン攻撃が<strong>まだ続いている</strong>ことを確認</td>
          </tr>
          <tr>
            <td>11月28日</td>
            <td>AhnLab ASEC が包括的な技術解析を公開</td>
          </tr>
          <tr>
            <td>12月1日</td>
            <td>Q-Dir 12.86 が公開（公開情報では Windows 11 向けの微調整と言語ファイルの最適化とされている）</td>
          </tr>
        </tbody>
      </table>
      <p>
        ここで注目してほしいのは、<strong>11月16日に公開された 12.84 と、11月21日の 12.85 が、どちらも汚染バージョンのリストに入っている</strong>ことです。
      </p>
      <p>
        報道によれば、開発者は当初これを<strong>Windows Defender の誤検知</strong>と受け止めていました。結果として、<strong>「修正版」として案内されたものを入れた利用者が、改めて感染する</strong>状況が生まれています。
      </p>
      <p>
        これは特定の開発者を責める話ではありません。<strong>個人や小規模で運営されているフリーソフトでは、配布基盤が侵害されたときに検知・対応する体制がない</strong>という構造的な問題です。そして利用者から見れば、<strong>「作者が大丈夫と言っている」は安全の根拠にならない</strong>ということでもあります。
      </p>

      <h2>感染の流れ（ASEC の解析より）</h2>
      <ol>
        <li>
          <strong>改ざんされたインストーラを実行</strong>する（公式サイトからのダウンロード、またはアップデート経由）
        </li>
        <li>
          インストーラは内部に<strong>正規の（署名済みの）Q-Dir / DesktopOK 実行ファイル</strong>を持っており、これを <code>C:\Users\Public\</code> 配下に展開して起動する。<strong>利用者から見ると、ソフトは普通に動く</strong>
        </li>
        <li>
          その裏で外部サーバーに接続し、<strong>7-Zip ツールと Python RAT のパッケージ</strong>をダウンロードする
        </li>
        <li>
          Python 実行環境とRATを <code>C:\ProgramData\Microsoft\DeviceSync\b2</code> に展開する（このパスが使えない場合は <code>C:\ProgramData\DeviceSync\b2</code>）
        </li>
        <li>
          <strong>スケジュールタスクを登録</strong>して自動実行を確保する
        </li>
      </ol>
      <p>
        <strong>2番目が、この攻撃の肝</strong>です。正規のアプリがちゃんと起動するので、利用者には何も異常が見えません。「インストールしたらソフトが動かない」「変な画面が出た」といった、気づくきっかけが一切ありません。
      </p>
      <p>
        そして<strong>インストール先が <code>C:\ProgramData\Microsoft\DeviceSync\</code></strong> である点にも注意してください。<code>Microsoft</code> という名前のフォルダ配下に置くことで、ファイル一覧をざっと眺めただけでは不審に見えないようにしています。
      </p>

      <h3>永続化とC2</h3>
      <table>
        <thead>
          <tr><th>項目</th><th>値</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>スケジュールタスク名</td>
            <td><code>\UPnp\MicrosoftEdge_dcntel</code></td>
          </tr>
          <tr>
            <td>実行コマンド</td>
            <td><code>[インストール先]\py39\pythonw.exe &quot;[インストール先]\py39\agent\py_client_dsv2.py&quot;</code></td>
          </tr>
          <tr>
            <td>レジストリ Run エントリ</td>
            <td><code>DeviceSyncUpdate_b2</code></td>
          </tr>
          <tr>
            <td>C2サーバー</td>
            <td><code>8.210.69[.]51:9876</code></td>
          </tr>
          <tr>
            <td>ダウンロード元</td>
            <td><code>hxxps://mail.c1a2[.]top/dl/7zr.exe</code>（7-Zip）<br /><code>hxxps://mail.c1a2[.]top/dl/dsv2_py39_agent.7z</code>（RAT本体）</td>
          </tr>
        </tbody>
      </table>
      <p>
        タスク名が <code>MicrosoftEdge_dcntel</code>、レジストリ名が <code>DeviceSyncUpdate_b2</code>。<strong>いずれも正規のWindows機能らしく見える命名</strong>です。タスクスケジューラを開いて名前を眺めるだけでは見落とします。
      </p>
      <p>
        ※ URLとIPは誤ってアクセスしないよう無害化表記（<code>hxxps</code>、<code>[.]</code>）にしています。ログ検索などの防御目的で使ってください。
      </p>

      <h3>RATができること</h3>
      <ul>
        <li>シェルコマンドの実行</li>
        <li>Pythonコードの実行</li>
        <li>ファイルのアップロード／ダウンロード</li>
        <li>スクリーンショットの取得</li>
        <li>OS・システム情報の収集</li>
        <li><strong>セキュリティ製品の特定</strong></li>
      </ul>
      <p>
        最後の項目について、ASEC は<strong>RATが 1,206 個のプロセス名リストを内蔵</strong>し、実行中のプロセスと突き合わせて、その端末でどのセキュリティ製品が動いているかを判定していると報告しています。CrowdStrike Falcon、SentinelOne、Kaspersky、Trend Micro、Bitdefender、Sophos といった国際的な製品に加え、AhnLab V3 など韓国製品も含まれていました。
      </p>
      <p>
        <strong>導入済みの防御製品を把握してから次の行動を決める</strong>——攻撃者側も、防御側の構成を偵察してから動いているということです。
      </p>

      <h2>前回の教訓と逆：今回は「検証」が効いた</h2>
      <p>
        直前に書いた記事で、2026年8月の npm 大規模ワームを扱いました。そこでの結論は<strong>「署名も来歴も有効なまま汚染されたので、検証では止まらなかった」</strong>というものでした。
      </p>
      <p>
        → <Link href="/learn/security/supply-chain-2026-provenance">サプライチェーン攻撃2026後半 - 署名も来歴も「有効」なまま汚染された</Link>
      </p>
      <p>
        <strong>今回は逆です。</strong>
      </p>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>npm の事案（2026年8月）</th>
            <th>Q-Dir の事案（2026年11月）</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>攻撃者が奪ったもの</td>
            <td><strong>正規のリリース経路そのもの</strong>（CI・公開権限）</td>
            <td>配布サーバー上のファイル</td>
          </tr>
          <tr>
            <td>署名</td>
            <td><strong>有効</strong>（GitHub Actions が署名）</td>
            <td><strong>なし</strong>（正規版は署名あり）</td>
          </tr>
          <tr>
            <td>ファイルサイズ</td>
            <td>不審な差は出にくい</td>
            <td><strong>正規版の約2倍</strong></td>
          </tr>
          <tr>
            <td>検証で気づけたか</td>
            <td><strong>気づけない</strong></td>
            <td><strong>気づけた</strong></td>
          </tr>
        </tbody>
      </table>
      <p>
        つまり<strong>今回は、署名の有無とハッシュを確認していれば防げた</strong>類の攻撃でした。配布元のサーバー上でファイルが差し替えられただけなので、<strong>正規の署名鍵は攻撃者の手に渡っていない</strong>。だから悪性インストーラには署名を付けられなかったわけです。
      </p>
      <p>
        ここから引き出せる実務的な結論は、<strong>「検証は万能ではないが、やらない理由にはならない」</strong>ということです。npm の事案で突破されたからといって署名確認をやめれば、今回のような事案は素通りします。<strong>2つの事案は、同じ防御策の有効なケースと無効なケースを示している</strong>と捉えるのが正確です。
      </p>
      <p>
        ダウンロードしたファイルのSHA-256は、{" "}
        <Link href="/tools/hash-generator">Hash Generator</Link>{" "}
        で計算できます。ブラウザ内で処理され、ファイルはどこにも送信されません。配布元が公開しているハッシュと突き合わせてください。
      </p>

      <h2>自分のPCを確認する手順</h2>
      <p>
        Q-Dir や DesktopOK を使った覚えがある場合、次の順で確認します。管理者権限の PowerShell で実行してください。
      </p>

      <h3>1. RATの設置先があるか</h3>
      <pre><code>{`Test-Path "C:\\ProgramData\\Microsoft\\DeviceSync\\b2"
Test-Path "C:\\ProgramData\\DeviceSync\\b2"`}</code></pre>
      <p>
        どちらかが <code>True</code> なら、<strong>その時点で侵害を疑ってください</strong>。
      </p>

      <h3>2. スケジュールタスク</h3>
      <pre><code>{`Get-ScheduledTask | Where-Object { $_.TaskName -like "*MicrosoftEdge_dcntel*" -or $_.TaskPath -like "*UPnp*" }`}</code></pre>

      <h3>3. レジストリの自動実行</h3>
      <pre><code>{`Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" |
  Select-Object -Property * |
  Format-List
# DeviceSyncUpdate_b2 という名前がないか確認する`}</code></pre>

      <h3>4. 見覚えのないPython</h3>
      <pre><code>{`Get-ChildItem -Path "C:\\ProgramData" -Recurse -Filter "pythonw.exe" -ErrorAction SilentlyContinue
Get-ChildItem -Path "C:\\ProgramData" -Recurse -Filter "py_client_dsv2.py" -ErrorAction SilentlyContinue`}</code></pre>
      <p>
        <strong>Pythonを入れた覚えがないのに <code>pythonw.exe</code> が <code>C:\ProgramData</code> 配下にある</strong>場合は要注意です。
      </p>

      <h3>5. 通信</h3>
      <pre><code>{`Get-NetTCPConnection -State Established |
  Where-Object { $_.RemoteAddress -eq "8.210.69.51" }`}</code></pre>
      <p>
        プロキシやファイアウォールのログがあるなら、<code>8.210.69.51</code> と <code>mail.c1a2[.]top</code> への通信を<strong>11月9日以降にさかのぼって</strong>検索してください。
      </p>

      <h3>6. インストーラが残っていればハッシュを確認</h3>
      <pre><code>{`Get-FileHash .\\Q-Dir_Installer.exe -Algorithm SHA256`}</code></pre>
      <p>
        公表されている悪性ファイルのSHA-256（ASEC公表、先頭のみ）: Q-Dir 12.85.0.0 は <code>434b67dd...</code>、Q-Dir 12.84.0.0 は <code>cf9e2433...</code>、DesktopOK 12.85.0.0 は <code>c12651f2...</code>。
      </p>

      <h2>見つかった場合：アンインストールでは消えません</h2>
      <p>
        <strong>ここが最も重要な注意点です。</strong>Q-Dir や DesktopOK をアンインストールしても、RATは別のディレクトリに常駐しているため残り続けます。
      </p>
      <p>
        対応の方向性は次のとおりです。
      </p>
      <ol>
        <li>
          <strong>ネットワークから切り離す</strong>（C2との通信を止める）
        </li>
        <li>
          <strong>スケジュールタスクとレジストリRunエントリを削除</strong>し、設置ディレクトリを削除する
        </li>
        <li>
          <strong>認証情報をすべて変更する</strong>。RATはシェルコマンドを実行できるので、ブラウザに保存したパスワード、SSH鍵、クラウドの認証情報、保存済みトークンは<strong>すべて漏れた前提</strong>で扱う
        </li>
        <li>
          <strong>可能ならOSを再インストールする</strong>。任意のコードを実行された端末を「掃除して戻す」のは、一般に確実ではありません
        </li>
        <li>
          <strong>業務端末なら、個人情報が関わるかを確認する</strong>。不正アクセスによる漏えいのおそれは、件数に関係なく個人情報保護委員会への報告対象（施行規則7条3号）になり得ます
        </li>
      </ol>
      <p>
        対応全体の進め方は{" "}
        <Link href="/learn/security/incident-response-guide">セキュリティインシデント対応手順</Link>{" "}
        に、報告義務の判断は{" "}
        <Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>{" "}
        にまとめています。盗まれた認証情報がどう悪用されるかは{" "}
        <Link href="/learn/security/infostealer-session-hijacking">インフォスティーラーとセッションCookie窃取</Link>{" "}
        が参考になります。
      </p>

      <h2>フリーソフトとの付き合い方を、どう見直すか</h2>
      <p>
        「フリーソフトは危ないから使うな」は現実的ではありません。Q-Dir も DesktopOK も、長年使われてきた実用的なツールです。<strong>問題はソフトの良し悪しではなく、配布基盤の堅牢性が作者の体制に依存している</strong>点にあります。
      </p>
      <p>
        現実的な見直し方を挙げます。
      </p>
      <ul>
        <li>
          <strong>ダウンロード直後に署名を確認する</strong>。ファイルを右クリック →「プロパティ」→「デジタル署名」タブ。<strong>普段は署名があるソフトに、ある日署名がなければ異常</strong>です。今回はこれで気づけました
        </li>
        <li>
          <strong>ファイルサイズを覚えておく（あるいは比較する）</strong>。今回は約2倍でした。マイナーバージョンアップでサイズが倍になるのは不自然です
        </li>
        <li>
          <strong>自動更新を無条件に信用しない</strong>。今回はアップデート経路でも配布されました。更新のたびに署名を確認するのが理想ですが、難しければ<strong>重要な端末では自動更新を避け、手動で確認してから入れる</strong>
        </li>
        <li>
          <strong>更新を急がない</strong>。公開直後に飛びつかず数日置くと、今回のように研究者の指摘が出てから判断できます
        </li>
        <li>
          <strong>EDR/Defenderの警告を「誤検知」で片付けない</strong>。今回、最初に異常を捉えたのは Microsoft Defender for Endpoint でした（11月9日）。公開での指摘より3日早い
        </li>
      </ul>
      <p>
        最後の項目は、この事案全体で最も実務的な教訓かもしれません。<strong>検知は出ていました。</strong>それが誤検知として扱われている間に、被害が広がりました。
      </p>

      <h2>チェックリスト</h2>
      <ul>
        <li>☐ Q-Dir / DesktopOK を<strong>2026年11月前後にインストールまたは更新</strong>していないか確認した</li>
        <li>☐ <code>C:\ProgramData\Microsoft\DeviceSync\b2</code> と <code>C:\ProgramData\DeviceSync\b2</code> の有無を確認した</li>
        <li>☐ スケジュールタスク <code>\UPnp\MicrosoftEdge_dcntel</code> の有無を確認した</li>
        <li>☐ レジストリ Run の <code>DeviceSyncUpdate_b2</code> の有無を確認した</li>
        <li>☐ 覚えのない <code>pythonw.exe</code> / <code>py_client_dsv2.py</code> がないか確認した</li>
        <li>☐ <code>8.210.69.51</code> / <code>mail.c1a2[.]top</code> への通信を<strong>11月9日以降にさかのぼって</strong>ログ検索した</li>
        <li>☐ 該当した場合、<strong>アンインストールだけで済ませていない</strong></li>
        <li>☐ 該当した場合、<strong>認証情報をすべて変更</strong>した</li>
        <li>☐ 今後ダウンロードするとき、<strong>署名とハッシュを確認</strong>する習慣がある</li>
        <li>☐ セキュリティ製品の警告を、<strong>確認せずに誤検知と断定していない</strong></li>
      </ul>

      <h2>実体験：「公式サイトから」で止まっていた自分の判断基準</h2>
      <p>
        この事案を読んで、自分の基準が甘かったと感じた点があります。私はこれまで、ソフトを入れるときの判断を<strong>「配布元が公式かどうか」でほぼ完結させていました</strong>。公式サイトなら安全、怪しいミラーサイトなら避ける、という線引きです。
      </p>
      <p>
        今回はその線引きが機能しません。<strong>公式サイトが配布していた</strong>のですから。しかも、既に入れていた人がアップデートで感染した。<strong>「入れるときに気をつける」という発想自体が、更新のある世界では足りない</strong>わけです。
      </p>
      <p>
        もう1つ、順序について考えさせられました。<strong>Defender が検知したのは11月9日</strong>で、研究者の公開指摘より3日早い。<strong>最初に気づいたのは機械で、それを誤検知として扱った判断のほうが後から覆された</strong>という構図です。セキュリティ製品の警告を前にしたとき、「このソフトは昔から使っているから大丈夫だろう」と考えるのは自然ですが、<strong>その「昔から使っている」が攻撃者にとっての狙い目</strong>でもあります。
      </p>
      <p>
        直前に npm の記事で「署名が有効でも安全とは限らない」と書いたばかりだったので、今回<strong>「署名がないことで見分けられた」事案</strong>に続けて当たったのは示唆的でした。署名検証は万能ではないが、外す理由にもならない。<strong>2つの事案を並べて初めて、その両方が腑に落ちた</strong>感じがあります。
      </p>
      <p>
        なお本サイトの開発環境でも確認しましたが、Q-Dir / DesktopOK は使用しておらず、該当はありませんでした。
      </p>

      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>AhnLab ASEC</strong>「Software Supply Chain Attack via the Official SoftwareOK Website: Tampering with Q-Dir and DesktopOK Installation Files」（2026年11月28日）── 感染チェーン、設置先 <code>C:\ProgramData\Microsoft\DeviceSync\b2</code>（代替 <code>C:\ProgramData\DeviceSync\b2</code>）、<code>py39\agent\py_client_dsv2.py</code>、スケジュールタスク <code>\UPnp\MicrosoftEdge_dcntel</code>、C2 <code>8.210.69[.]51:9876</code>、ダウンロード元 <code>mail.c1a2[.]top</code>、1,206個のセキュリティ製品プロセス名リスト、影響バージョン、SHA-256ハッシュ
        </li>
        <li>
          <strong>BleepingComputer</strong>「Q-Dir and DesktopOK Windows utilities compromised to push Python RAT」── 発見の時系列（11月9日 MDE検知、11月12日 Bert de Jong 氏の公表、11月14日 MajorGeeks での利用者報告、11月16日 Aura 氏の公表と開発者による12.84公開、11月21日 12.85公開、11月23日 攻撃継続の確認、11月28日 ASEC解析）、<strong>悪性インストーラは署名なしで正規版の約2倍のサイズ</strong>、内部の正規署名済み実行ファイルを起動して偽装すること、レジストリRun <code>DeviceSyncUpdate_b2</code>、アンインストールではRATが除去されないこと
        </li>
        <li>
          <strong>SoftwareOK 公式サイト</strong>── Q-Dir 12.86 が2026年12月1日に公開
        </li>
      </ul>
      <p>
        IoC（ハッシュ・IP・ドメイン）は防御目的での確認に使ってください。状況は更新されるため、対応時は ASEC および各セキュリティベンダーの最新情報をご確認ください。本記事に攻撃の実証コードは含めていません。
      </p>

      <h2>よくある質問</h2>
      <h3>Q-Dir や DesktopOK のどのバージョンが危険ですか？</h3>
      <p>
        AhnLab ASEC が汚染を確認したのは、Q-Dir が 12.83.0.0・12.84.0.0・12.85.0.0、DesktopOK が 12.82.0.0・12.85.0.0 です。注意すべきは、問題が指摘された後に公開された 12.84 と 12.85 も汚染リストに含まれている点です。報道によれば開発者は当初これを Windows Defender の誤検知と受け止めており、「修正版」として案内されたものを入れた利用者が改めて感染する状況が生まれていました。2026年11月前後にインストールまたは更新した場合は、バージョンに関わらず確認することをおすすめします。
      </p>

      <h3>公式サイトからダウンロードしたのに、なぜ感染するのですか？</h3>
      <p>
        配布サーバー上のファイルそのものが差し替えられていたためです。ダウンロード元が正しくても、そこに置かれているファイルが汚染されていれば感染します。さらにこの事案では、新規ダウンロードだけでなく、既にインストール済みのプログラムのアップデート処理でも悪性ファイルが生成されたと報告されています。「公式サイトから入れたから安全」「もう入れてあるから関係ない」のどちらも成り立ちません。
      </p>

      <h3>アンインストールすれば大丈夫ですか？</h3>
      <p>
        大丈夫ではありません。RATはQ-DirやDesktopOKの本体とは別に、C:\ProgramData\Microsoft\DeviceSync\b2（または C:\ProgramData\DeviceSync\b2）へ展開され、スケジュールタスクとレジストリのRunエントリで自動実行されます。アプリをアンインストールしても、これらは残り続けます。該当した場合は、ネットワークから切り離したうえでタスク・レジストリ・ディレクトリを削除し、認証情報をすべて変更してください。任意コード実行を許した端末は、可能であればOSの再インストールが確実です。
      </p>

      <h3>自分のPCが感染しているか、どう確認すればよいですか？</h3>
      <p>
        管理者権限のPowerShellで次を確認してください。① C:\ProgramData\Microsoft\DeviceSync\b2 と C:\ProgramData\DeviceSync\b2 の存在、② スケジュールタスク \UPnp\MicrosoftEdge_dcntel の有無、③ レジストリ HKCU:\Software\Microsoft\Windows\CurrentVersion\Run に DeviceSyncUpdate_b2 がないか、④ 覚えのない pythonw.exe や py_client_dsv2.py が C:\ProgramData 配下にないか、⑤ 8.210.69.51 や mail.c1a2[.]top への通信が2026年11月9日以降のログにないか。ひとつでも該当すれば侵害を疑ってください。
      </p>

      <h3>署名やハッシュの確認は意味がありますか？</h3>
      <p>
        この事案では有効でした。悪性インストーラは署名がなく、正規版の約2倍のサイズでした。配布サーバー上のファイルが差し替えられただけで、正規の署名鍵は攻撃者の手に渡っていなかったためです。ただし万能ではありません。2026年8月のnpmの大規模ワームでは、攻撃者がメンテナのアカウントと正規のCIを使ったため、汚染版すべてに有効な署名（provenance）が付いていました。署名確認は「効くケースと効かないケースがある対策」であって、やらない理由にはならない、と理解してください。
      </p>

      <h3>セキュリティ製品が警告を出したら、どう判断すべきですか？</h3>
      <p>
        すぐに誤検知と断定しないでください。この事案では、Microsoft Defender for Endpoint が2026年11月9日の時点で悪性バイナリを検知しており、研究者による公開指摘（11月12日）より3日早いタイミングでした。一方、開発者側は当初これをWindows Defenderの誤検知として扱っていました。検知自体は出ていたのに、誤検知という判断が挟まったことで対応が遅れた形です。長年使っているソフトほど「誤検知だろう」と考えがちですが、その信頼こそが攻撃者の狙い目になります。
      </p>

      <h2>おわりに</h2>
      <p>
        この事案が示しているのは、<strong>「どこから入手したか」だけでは安全を判断できない</strong>ということです。公式サイトが配布元であっても、その配布基盤が侵害されれば結果は同じになります。しかも更新経路まで汚染されると、<strong>慎重に入れた人も、入れっぱなしの人も、等しく影響を受けます</strong>。
      </p>
      <p>
        一方で、今回は<strong>気づく手がかりが確かに存在していました</strong>。署名がなかったこと、サイズが約2倍だったこと、そしてDefenderが11月9日に検知していたこと。<strong>手がかりは出ていて、それを拾うかどうかの問題だった</strong>わけです。
      </p>
      <p>
        まずは、Q-Dir や DesktopOK に心当たりがあるなら、<strong>上の PowerShell を1行目から実行してみてください</strong>。該当がなければ数分で終わります。該当した場合は、アンインストールで終わらせないことだけ、覚えておいてください。
      </p>
    </ArticleLayout>
  );
}
