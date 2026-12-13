import Link from "next/link";
import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "php-vulnerabilities-2026")!;

export default function Page() {
  return (
    <ArticleLayout article={article} faqInBody>
      <p>
        2026年の秋、PHP に<strong>2つの波</strong>で重大な脆弱性が公表されました。10月の <strong>php2shell</strong>（CVE-2026-109618 / CVE-2026-109619）と、11月19日の<strong>一斉セキュリティリリース</strong>（Critical 7件）です。
      </p>
      <p>
        どちらも「認証不要のリモートコード実行」を含むため、見出しだけを追うと両方とも同じ緊急度に見えます。<strong>しかし実際の緊急度はまったく違います。</strong>一方はすでに実環境で悪用され、米CISAが修正期限3日＋フォレンジック調査を課した水準。もう一方は<strong>PHP自身が「非デフォルト構成でのみ影響する」と説明</strong>しているものです。
      </p>
      <p>
        この記事では、両者を<strong>CVSS・EPSS・CISA KEV の実測値</strong>で並べて緊急度の差を示し、<strong>自社が該当するかを判定する手順</strong>に落とします。攻撃の実証コード（PoC）は扱いません。
      </p>

      <h2>結論：2つの波は、やるべきことが違う</h2>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>第1波：php2shell（10月21日）</th>
            <th>第2波：11月19日リリース</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>CVE</strong></td>
            <td>CVE-2026-109618 / CVE-2026-109619</td>
            <td>Critical 7件（CVE-2026-115560 ほか）</td>
          </tr>
          <tr>
            <td><strong>CVSS v4.0</strong></td>
            <td>9.2</td>
            <td>9.2（Critical 7件）</td>
          </tr>
          <tr>
            <td><strong>実際の悪用</strong></td>
            <td><strong>確認済み（KEV収録）</strong></td>
            <td>公表時点で確認報告なし</td>
          </tr>
          <tr>
            <td><strong>該当条件</strong></td>
            <td><strong>Webリクエストを処理していれば原則すべて</strong></td>
            <td><strong>多くは非デフォルト構成が前提</strong></td>
          </tr>
          <tr>
            <td><strong>やること</strong></td>
            <td>即パッチ。未適用なら侵害調査も</td>
            <td>まず条件に該当するか確認 → 計画的に更新</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>CVSSだけを見ると両方9.2で同じに見える</strong>のに、やるべきことは別物です。これは脆弱性の優先順位付けで繰り返し起きる問題で、別記事にまとめた<strong>CVSS・EPSS・KEV・SSVC の使い分け</strong>がそのまま効く場面です。
      </p>
      <p>
        → <Link href="/learn/security/vulnerability-prioritization">脆弱性の優先順位の付け方 - CVSS・EPSS・KEV・SSVC の使い分け</Link>
      </p>

      <h2>時系列</h2>
      <table>
        <thead>
          <tr><th>日付</th><th>できごと</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>2026年10月21日</td>
            <td>PHP が <strong>8.5.12 / 8.4.27 / 8.3.36 / 8.2.35</strong> を公開（php2shell の修正）。同日、CISA が注意喚起を発出</td>
          </tr>
          <tr>
            <td>2026年10月23日</td>
            <td>PHP が CVE-2026-115560 について<strong>情報提供のアドバイザリ</strong>を公開し、暫定緩和として <code>session.upload_progress.enabled=0</code> を推奨</td>
          </tr>
          <tr>
            <td><strong>2026年10月26日</strong></td>
            <td><strong>CISA が php2shell の2件を KEV カタログへ追加</strong>（＝実際に悪用された証拠あり）</td>
          </tr>
          <tr>
            <td>2026年11月19日</td>
            <td>PHP が <strong>8.5.13 / 8.4.28 / 8.3.37 / 8.2.36</strong> と新系列 <strong>8.6.0</strong> を公開。Critical 7件を含む多数の脆弱性を修正</td>
          </tr>
        </tbody>
      </table>

      <h2>第1波：php2shell（CVE-2026-109618 / CVE-2026-109619）</h2>
      <p>
        2件とも<strong>認証不要のリモートコード実行</strong>に至るもので、CVSS v4.0 は <strong>9.2</strong>。CISA の KEV カタログには次のように登録されています。
      </p>
      <ul>
        <li>
          <strong>CVE-2026-109618</strong>「PHP Memory Corruption Vulnerability」── メモリ不足（out-of-memory）の処理が、内部のリクエストデータが<strong>部分的にしか初期化されていない状態</strong>で PHP を中断させることがあり、その後のリクエスト後片付けが、不正なデータを正常なものとして扱ってしまう
        </li>
        <li>
          <strong>CVE-2026-109619</strong>「PHP Stale Internal Request-State Vulnerability」── リクエストに紐づく内部状態が、<strong>裏付けとなるメモリが解放された後も残存</strong>することがあり、同じワーカーが処理する後続のリクエストが、通常の初期化でリセットされる前にその古い状態を使ってしまう
        </li>
      </ul>
      <p>
        重要なのは<strong>該当範囲の広さ</strong>です。報告によれば、脆弱なコードは<strong>2012年リリースの PHP 5.4.0 まで遡ります</strong>。特殊な拡張モジュールや珍しい設定が条件ではなく、<strong>Webリクエストを処理している PHP であれば原則として対象</strong>です。「うちは変わった使い方をしていないから大丈夫」が通用しません。
      </p>

      <h3>4指標で採点すると、議論の余地がない</h3>
      <p>
        ここで、別記事で整理した4つの指標を実際に当ててみます。EPSS と KEV は<strong>2026年12月1日時点の値を API から取得</strong>したものです。
      </p>
      <table>
        <thead>
          <tr><th>指標</th><th>値</th><th>意味</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>CVSS v4.0</strong></td>
            <td>9.2（Critical）</td>
            <td>悪用されたときの深刻度は最上位</td>
          </tr>
          <tr>
            <td><strong>EPSS</strong></td>
            <td><strong>0.99999</strong>（パーセンタイル <strong>1.00000 / 0.99999</strong>）</td>
            <td>今後30日に悪用される確率が<strong>実質100%</strong>。全CVE中の最上位</td>
          </tr>
          <tr>
            <td><strong>CISA KEV</strong></td>
            <td><strong>収録済み（2026年10月26日追加）</strong></td>
            <td>予測ではなく<strong>実際に悪用された証拠がある</strong></td>
          </tr>
          <tr>
            <td><strong>SSVC</strong></td>
            <td><strong>Immediate</strong> 相当</td>
            <td>Exploitation = Active、Exposure = Open、Automatable = Yes</td>
          </tr>
        </tbody>
      </table>
      <p>
        EPSS 0.99999 がどれだけ異常な値かは、分布と比べると分かります。先日 EPSS の API を集計したところ、<strong>スコアが付いている414,463件のうち EPSS が 0.5 を超えるのは3,430件（0.83%）だけ</strong>でした。php2shell はその上限に張り付いています。
      </p>
      <p>
        KEV エントリには、さらに踏み込んだ指定があります。
      </p>
      <ul>
        <li><strong>追加日 2026年10月26日 / 期限 2026年10月29日</strong> ── 猶予<strong>3日</strong></li>
        <li><strong><code>forensicTriage: Yes</code></strong> ── パッチを当てるだけでなく、<strong>フォレンジック調査の実施</strong>が求められる区分</li>
      </ul>
      <p>
        これは BOD 26-04 が定める<strong>最も厳しい区分</strong>です（対象は米国連邦政府機関で、日本の民間企業に直接の義務はありません）。「公開されていて・悪用されていて・自動化可能で・完全に制御を奪われる」という条件が揃うと3日＋フォレンジックになる、という設計がそのまま適用された例です。
      </p>
      <p>
        <strong>なぜフォレンジックまで求められるのか。</strong>すでに悪用が始まっていた脆弱性なので、<strong>パッチ適用時点で既に侵入されている可能性がある</strong>からです。パッチは将来の侵入を防ぎますが、過去の侵入は消しません。
      </p>

      <h3>CISA が示した対応</h3>
      <p>
        CISA の注意喚起は、次の対応を求めています。
      </p>
      <ul>
        <li><strong>直ちにパッチを適用</strong>し、インターネットに面したシステムを優先する</li>
        <li>組織内の<strong>すべての PHP システムを洗い出して棚卸しする</strong></li>
        <li>すぐにパッチを当てられないシステムは、<strong>当てられるまでオフラインにする</strong></li>
        <li>暫定措置として WAF を使う</li>
        <li><strong>PHP のワーカープロセスがシェルを起動していないか</strong>など、不審な挙動を監視する</li>
      </ul>
      <p>
        最後の「PHPワーカーがシェルを起動する」は、侵害された場合に最初に出る典型的な兆候です。ログやプロセス監視で見るべき具体的な対象として、覚えておく価値があります。インシデントが疑われる場合の進め方は{" "}
        <Link href="/learn/security/incident-response-guide">セキュリティインシデント対応手順</Link>{" "}
        に、個人データが絡む場合の報告義務は{" "}
        <Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>{" "}
        にまとめています。<strong>不正アクセスは件数に関係なく報告対象（規則7条3号）</strong>になる点に注意してください。
      </p>

      <h2>第2波：2026年11月19日の一斉リリース</h2>
      <p>
        11月19日、PHP は全サポート対象ブランチに対してセキュリティリリースを公開しました。
      </p>
      <table>
        <thead>
          <tr><th>ブランチ</th><th>修正版</th></tr>
        </thead>
        <tbody>
          <tr><td>8.2</td><td><strong>8.2.36</strong></td></tr>
          <tr><td>8.3</td><td><strong>8.3.37</strong></td></tr>
          <tr><td>8.4</td><td><strong>8.4.28</strong></td></tr>
          <tr><td>8.5</td><td><strong>8.5.13</strong></td></tr>
          <tr><td>8.6（新系列）</td><td><strong>8.6.0</strong>（同じ修正を含む）</td></tr>
        </tbody>
      </table>
      <p>
        修正件数は<strong>公開情報によって17件とするものと18件とするものがあります</strong>。正確な件数と全リストは php.net の ChangeLog でご確認ください。<strong>Critical が7件</strong>という点は各情報源で一致しています。
      </p>

      <h3>Critical 7件</h3>
      <table>
        <thead>
          <tr><th>CVE</th><th>コンポーネント</th><th>内容</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>CVE-2026-115560</strong></td>
            <td>Session</td>
            <td>session upload progress におけるシリアライザの不一致から RCE に至る</td>
          </tr>
          <tr>
            <td><strong>CVE-2026-126714</strong><br />（phpAfterShell）</td>
            <td>Session（files ハンドラ）</td>
            <td>書き込み途中で中断されたセッションに残った末尾バイトがデシリアライズされ、RCE に至る</td>
          </tr>
          <tr>
            <td>CVE-2026-129481</td>
            <td>Session</td>
            <td>セッションの shutdown が中断されたときの use-after-free</td>
          </tr>
          <tr>
            <td><strong>CVE-2026-129289</strong></td>
            <td>PHP-FPM</td>
            <td>読み切られていないリクエストボディを介したリクエストスマグリング</td>
          </tr>
          <tr>
            <td>CVE-2026-129474</td>
            <td>Core</td>
            <td>マジックメソッドのバックトレースにおける use-after-free</td>
          </tr>
          <tr>
            <td>CVE-2026-129182</td>
            <td>Core</td>
            <td>shutdown 後に <code>last_fatal_error_backtrace</code> が再投入されることによる use-after-free</td>
          </tr>
          <tr>
            <td>CVE-2026-129496</td>
            <td>Date</td>
            <td>タイムゾーンキャッシュの use-after-free</td>
          </tr>
        </tbody>
      </table>

      <h3>ここが第1波との決定的な違い</h3>
      <p>
        報道では「Critical 7件」が強調されますが、<strong>PHP 自身は、これらの Critical は非デフォルト構成や一般的でないセットアップでのみ影響すると説明しています。</strong>
      </p>
      <p>
        具体的な条件が分かっているものを挙げます。
      </p>
      <ul>
        <li>
          <strong>CVE-2026-129289（PHP-FPM のリクエストスマグリング）</strong>：悪用には、<strong>バックエンドへの持続的接続を有効にしているフロントエンド</strong>（nginx の <code>fastcgi_keep_conn on</code>、Apache <code>mod_proxy_fcgi</code> の <code>enablereuse=on</code> など）と、<strong><code>php://input</code> を開いて最後まで読まないアプリケーションの処理経路</strong>の両方が必要
        </li>
        <li>
          <strong>CVE-2026-115560（セッションのシリアライザ不一致）</strong>：<strong>両方</strong>が成立していることが条件。①設定で <code>session.serialize_handler</code> が <code>php_binary</code> または <code>php_serialize</code> になっていて、コード側が <code>ini_set()</code> でハンドラを <code>php</code> に切り替えている ②session upload progress が有効（<strong>これは PHP の既定値</strong>）
        </li>
      </ul>
      <p>
        つまり<strong>「PHPを使っている」だけでは該当しません</strong>。①の「設定とコードでシリアライザがねじれている」構成は、意図的にそう書いていなければ普通は起きません。
      </p>
      <p>
        リクエストスマグリングという攻撃手法そのものは{" "}
        <Link href="/learn/network/proxy-vs-reverse-proxy">プロキシとリバースプロキシの違い</Link>{" "}
        で、デシリアライズの危険性は{" "}
        <Link href="/learn/security/supply-chain-attacks">サプライチェーン攻撃</Link>{" "}
        でも触れています。
      </p>

      <h3>4指標で採点する</h3>
      <p>
        第2波についても EPSS を取得しました（2026年12月1日時点）。KEV はいずれも<strong>未収録</strong>です（カタログ版 2026.11.30 で確認）。
      </p>
      <table>
        <thead>
          <tr><th>CVE</th><th>EPSS</th><th>パーセンタイル</th><th>KEV</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>CVE-2026-115560</strong></td><td><strong>0.866</strong></td><td>0.9974</td><td>未収録</td></tr>
          <tr><td>CVE-2026-129289</td><td>0.443</td><td>0.9878</td><td>未収録</td></tr>
          <tr><td>CVE-2026-126714</td><td>0.316</td><td>0.9832</td><td>未収録</td></tr>
          <tr><td>CVE-2026-129182</td><td>0.240</td><td>0.9788</td><td>未収録</td></tr>
          <tr><td>CVE-2026-129474</td><td>0.212</td><td>0.9764</td><td>未収録</td></tr>
          <tr><td>CVE-2026-129496</td><td>0.111</td><td>0.9602</td><td>未収録</td></tr>
          <tr><td>CVE-2026-129481</td><td>0.086</td><td>0.9522</td><td>未収録</td></tr>
        </tbody>
      </table>
      <p>
        読み取れることが2つあります。
      </p>
      <p>
        <strong>1つ目。同じ「Critical 7件」でも、EPSS は 0.866 から 0.086 まで10倍の開きがあります。</strong>CVSS はすべて 9.2 なので、CVSS だけ見ていると7件が横並びに見えます。しかし悪用されやすさの推定値はまったく違う。<strong>7件を同列に扱って全部を緊急対応するのは、現実的でないうえに合理的でもありません。</strong>
      </p>
      <p>
        <strong>2つ目。それでも全件がパーセンタイル0.95以上</strong>です。絶対値では低く見える 0.086 でも、全CVEの中では上位5%に入ります。<strong>「後回しでよい」という意味ではありません。</strong>
      </p>
      <p>
        第1波（EPSS 0.99999・KEV収録）と比べれば緊急度は明確に下がる。しかし放置してよい水準でもない。<strong>これが「条件に該当するか確認したうえで、計画的に更新する」という結論になる理由</strong>です。
      </p>

      <h2>自社が該当するか判定する手順</h2>
      <ol>
        <li>
          <strong>PHPのバージョンを確認する。</strong>
          <pre><code>{`$ php -v
# Webサーバー経由の実行系が別なこともあるので、
# 可能なら phpinfo() やサーバー管理画面でも確認する`}</code></pre>
          CLI と Web（FPM / mod_php）で<strong>別のバージョンが動いていることがあります</strong>。片方だけ見て安心しないでください。
        </li>
        <li>
          <strong>第1波（php2shell）の修正が入っているかを見る。</strong>8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 <strong>以上</strong>であれば適用済みです。これを満たしていないなら、ここが最優先です。
        </li>
        <li>
          <strong>第2波の修正が入っているかを見る。</strong>8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0 以上。
        </li>
        <li>
          <strong>第2波の条件に該当するか確認する。</strong><code>session.serialize_handler</code> の設定とコード内の <code>ini_set()</code>、フロントエンドの <code>fastcgi_keep_conn</code> / <code>enablereuse</code>、<code>php://input</code> の扱い。<strong>該当しなければ、通常の更新サイクルで対応すれば十分</strong>です。
        </li>
        <li>
          <strong>第1波を長く未適用だった場合は、侵害の有無を確認する。</strong>パッチ適用は過去の侵入を取り消しません。Webシェルの設置痕跡、PHPワーカーからのシェル起動、見覚えのないファイルの追加や cron の変更などを確認します。
        </li>
        <li>
          <strong>ディストリビューションのパッケージを使っている場合は、バージョン番号で判断しない。</strong>後述します。
        </li>
      </ol>

      <h3>注意：バージョン番号だけでは判断できないことがある</h3>
      <p>
        Debian・Ubuntu・RHEL 系などのディストリビューションは、<strong>バージョン番号を上げずに修正だけを取り込む（バックポート）</strong>運用をします。<code>php -v</code> が <code>8.2.7</code> のように古く見えても、ディストリビューションのパッケージとしては修正済み、ということが普通に起きます。
      </p>
      <p>
        この場合は<strong>ディストリビューションのセキュリティ告知とパッケージのリビジョンで確認</strong>してください。逆に、自前でビルドした PHP や、サポートの切れた OS に載っている PHP は、この恩恵を受けられません。
      </p>
      <p>
        この「バージョン番号と実際の修正状況がずれる」問題は、脆弱性管理で判断を誤りやすい代表例です。
      </p>

      <h2>PHP 8.1 以前を使っている場合</h2>
      <p>
        PHP 8.1 以前は<strong>PHP プロジェクトのサポートが終了しています</strong>。原則として、今回のような修正は提供されません。
      </p>
      <p>
        ただし第1波の php2shell については、影響の広さから<strong>7.4・8.0・8.1 向けのバックポートパッチが用意された</strong>と報告されています。これは例外的な対応と考えるべきで、<strong>今後も同じ扱いが続く保証はありません</strong>。
      </p>
      <p>
        参考までに、PHP 公式のサポート期限は次のとおりです（2026年12月時点）。
      </p>
      <table>
        <thead>
          <tr><th>ブランチ</th><th>セキュリティサポート終了</th></tr>
        </thead>
        <tbody>
          <tr><td>8.2</td><td><strong>2026年12月31日</strong>（まもなく終了）</td></tr>
          <tr><td>8.3</td><td>2027年12月31日</td></tr>
          <tr><td>8.4</td><td>2028年12月31日</td></tr>
          <tr><td>8.5</td><td>2029年12月31日</td></tr>
          <tr><td>8.6</td><td>2030年12月31日</td></tr>
        </tbody>
      </table>
      <p>
        <strong>8.2 は2026年12月31日でセキュリティサポートが終わります。</strong>今回の 8.2.36 で安心して止まるのではなく、<strong>8.3 以上への移行を今から計画してください</strong>。今回のような緊急リリースが来たときに、修正版が出ない側に立つことになります。
      </p>

      <h2>レンタルサーバーを使っている場合</h2>
      <p>
        共用レンタルサーバーでは、PHP 本体の更新は<strong>事業者側が行います</strong>。利用者がやることは次の2つです。
      </p>
      <ul>
        <li>
          <strong>管理画面で、自分のサイトに割り当てられている PHP バージョンを確認する。</strong>多くの事業者はバージョンを利用者が選べる形にしており、<strong>古いバージョンを選んだまま放置されている</strong>ことがあります。事業者が最新版を用意していても、自分の設定が古いままなら意味がありません
        </li>
        <li>
          <strong>事業者からのお知らせを確認する。</strong>今回のような一斉リリースでは、対応状況が告知されます
        </li>
      </ul>
      <p>
        WordPress など PHP アプリを動かしている場合、<strong>アプリ側を最新にしても PHP 本体が古ければ今回の脆弱性は残ります</strong>。レイヤーが違うので、別々に確認してください。
      </p>
      <p>
        VPS や専用サーバーの場合は、更新の責任は利用者側にあります。
      </p>

      <h2>チェックリスト</h2>
      <ul>
        <li>☐ Web で動いている PHP のバージョンを確認した（CLI とは別に）</li>
        <li>☐ <strong>第1波（php2shell）の修正</strong>が入っている（8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 以上）</li>
        <li>☐ 第2波の修正が入っている（8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0 以上）</li>
        <li>☐ ディストリのパッケージを使っている場合、<strong>バージョン番号ではなくパッケージのリビジョンで</strong>確認した</li>
        <li>☐ 第2波の該当条件（<code>session.serialize_handler</code> と <code>ini_set()</code> のねじれ、<code>fastcgi_keep_conn</code> / <code>enablereuse</code>）を確認した</li>
        <li>☐ php2shell を長期間未適用だった場合、<strong>侵害の有無を確認</strong>した</li>
        <li>☐ レンタルサーバーなら、<strong>管理画面で自分のサイトのPHPバージョン設定</strong>を確認した</li>
        <li>☐ <strong>PHP 8.2 は2026年12月31日でサポート終了</strong>。移行計画がある</li>
        <li>☐ PHP 8.1 以前を使っていない（使っているなら移行計画がある）</li>
        <li>☐ インターネットに面した PHP を<strong>全部列挙できる</strong>（把握していないものがない）</li>
      </ul>

      <h2>実体験：4指標を作った翌週に、教科書のような事例が来た</h2>
      <p>
        先日、脆弱性の優先順位付けについて記事を書きました。CVSS は深刻度、EPSS は確率、KEV は事実、SSVC は行動——4つは競合せず、別の問いに答える道具だ、という整理です。そのときに使った実例は自分のサイトの <code>npm audit</code> でした。正直なところ、<strong>個人サイトの依存パッケージという小さな題材</strong>です。
      </p>
      <p>
        今回 PHP の件を調べていて、同じ枠組みが<strong>そのまま当てはまる事例</strong>に出会いました。しかも理想的な形で、です。
      </p>
      <p>
        <strong>CVSS は両方の波で 9.2。完全に同じです。</strong>ここだけ見れば区別がつきません。ところが EPSS と KEV を引いた瞬間に景色が変わりました。第1波は <strong>EPSS 0.99999・KEV収録・修正期限3日＋フォレンジック必須</strong>。第2波は <strong>KEV未収録、EPSS は 0.866 から 0.086 まで10倍の開き</strong>。同じ「Critical」という言葉の中に、これだけの差があります。
      </p>
      <p>
        とくに印象的だったのは、<strong>第2波の7件が EPSS で10倍ばらけていた</strong>ことです。CVSS はすべて 9.2 で横並びなのに、です。もし「Critical を全部、今すぐ」という運用をしていたら、7件すべてに同じ緊急対応をかけることになります。実際には、<strong>まず条件に該当するかを確認すれば大半は落ちる</strong>。前回の記事で「自分の環境に該当するか確認する段階で大半が落ちる」と書いたことが、そのまま再現されました。
      </p>
      <p>
        もう一つ、前回書ききれなかったことが確認できました。<strong>BOD 26-04 の修正期限表です。</strong>前回は、CISA の公式ページで期限の表が画像で提供されていて本文から日数を取れなかったため、<strong>日数を断定せず構造（4変数）だけを書きました</strong>。今回 KEV のエントリを直接見たところ、php2shell は<strong>追加日10月26日・期限10月29日＝3日</strong>、しかも <code>forensicTriage: Yes</code> でした。公開・悪用済み・自動化可能・完全制御という条件が揃ったときの最短区分が、実データとして確認できたわけです。<strong>読めなかった表の中身が、運用されている実データから裏付けられた</strong>のは、調べていて一番おもしろい瞬間でした。
      </p>
      <p>
        なお本サイトは Next.js（Node.js）で動いており、<strong>PHP は使っていないため今回の脆弱性の影響は受けません</strong>。確認したうえで書いています。
      </p>

      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>CISA「Critical Vulnerabilities in PHP Require Immediate Patching」</strong>（2026年10月21日）── CVE-2026-109618 / CVE-2026-109619、通称 php2shell、修正版 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35、認証不要の RCE、求められる対応（即時パッチ・棚卸し・オフライン化・WAF・PHPワーカーからのシェル起動の監視）
        </li>
        <li>
          <strong>CISA「Known Exploited Vulnerabilities Catalog」</strong>（カタログ版 2026.11.30 / 収録1,810件、2026年12月1日に取得）── CVE-2026-109618「PHP Memory Corruption Vulnerability」および CVE-2026-109619「PHP Stale Internal Request-State Vulnerability」。<strong>いずれも追加日2026年10月26日・期限2026年10月29日・<code>forensicTriage: Yes</code></strong>。11月公開の7件はいずれも未収録
        </li>
        <li>
          <strong>FIRST EPSS API</strong>（<code>api.first.org</code>、データ日付2026年12月1日）── php2shell 2件はいずれも <strong>EPSS 0.99999</strong>。11月公開分は CVE-2026-115560 が 0.866、以下 0.443 / 0.316 / 0.240 / 0.212 / 0.111 / 0.086
        </li>
        <li>
          <strong>PHP 公式「Supported Versions」</strong>── 8.2 のセキュリティサポートは2026年12月31日まで、8.3 は2027年、8.4 は2028年、8.5 は2029年、8.6 は2030年12月31日まで。8.1 以前はサポート終了
        </li>
        <li>
          <strong>php.net ChangeLog</strong>── 2026年11月19日に 8.6.0 および 8.5.13 を公開（8.4.28 / 8.3.37 / 8.2.36 も同日）。修正件数の正確な値と全リストはこちらで確認してください
        </li>
        <li>
          <strong>NCSC-NL「php2shell」リポジトリ</strong>（運用情報・2026年11月18日時点）── 影響バージョン、修正版、<strong>7.4 / 8.0 / 8.1 向けのバックポートパッチ</strong>の存在、2026年10月23日に PHP が CVE-2026-115560 について情報提供のアドバイザリを出し <code>session.upload_progress.enabled=0</code> を推奨したこと
        </li>
        <li>
          <strong>各ベンダーの技術解説</strong>── 11月19日リリースの Critical 7件の内訳とコンポーネント、CVE-2026-129289 および CVE-2026-115560 の成立条件、PHP が「Critical は非デフォルト構成や一般的でないセットアップでのみ影響する」と説明していること
        </li>
      </ul>
      <p>
        EPSS スコアは毎日更新され、KEV カタログも随時追加されます。本記事の値はいずれも取得日を明記しています。判断の際はご自身で最新の値を取り直してください。また、修正件数など情報源によって食い違う点は、php.net の一次情報でご確認ください。
      </p>

      <h2>よくある質問</h2>
      <h3>php2shell（CVE-2026-109618 / CVE-2026-109619）とは何ですか？</h3>
      <p>
        2026年10月21日に修正版が公開された PHP の2つの脆弱性の通称です。いずれも認証不要のリモートコード実行につながり、CVSS v4.0 は 9.2 です。CVE-2026-109618 はメモリ不足の処理が内部リクエストデータの初期化途中で PHP を中断させ、後片付けが不正なデータを正常なものとして扱ってしまうもの、CVE-2026-109619 はリクエストに紐づく内部状態がメモリ解放後も残存し、同じワーカーの後続リクエストが古い状態を使ってしまうものです。脆弱なコードは2012年の PHP 5.4.0 まで遡るとされ、Webリクエストを処理している PHP であれば原則として対象になります。CISA は2026年10月26日に両方を KEV カタログへ追加しており、実際に悪用された証拠があります。
      </p>

      <h3>自分のサイトが影響を受けるかどうか、どう確認すればよいですか？</h3>
      <p>
        まず Web で動いている PHP のバージョンを確認します。CLI の <code>php -v</code> と Web 側（PHP-FPM や mod_php）で別のバージョンが動いていることがあるため、phpinfo() やサーバー管理画面でも確認してください。第1波の修正は 8.5.12 / 8.4.27 / 8.3.36 / 8.2.35 以上、第2波は 8.5.13 / 8.4.28 / 8.3.37 / 8.2.36 / 8.6.0 以上で適用済みです。ただし Debian や RHEL 系などのディストリビューションはバージョン番号を上げずに修正を取り込むことがあるため、その場合はパッケージのリビジョンとディストリのセキュリティ告知で確認してください。レンタルサーバーなら管理画面で自分のサイトに割り当てたバージョン設定を確認します。
      </p>

      <h3>11月19日のCritical 7件は、すべて緊急対応が必要ですか？</h3>
      <p>
        一律の緊急対応は必要ないと考えられます。PHP 自身が、これらの Critical は非デフォルト構成や一般的でないセットアップでのみ影響すると説明しています。たとえば CVE-2026-129289 は、バックエンドへの持続的接続を有効にしたフロントエンド（nginx の fastcgi_keep_conn on、Apache の enablereuse=on など）と、php://input を開いて読み切らないアプリ処理の両方が必要です。CVE-2026-115560 は、session.serialize_handler が php_binary か php_serialize に設定されていて、かつコードが ini_set() でハンドラを php に切り替えている場合に限られます。EPSS も 0.866 から 0.086 まで10倍の開きがあり、CVSS がすべて 9.2 で横並びなのとは対照的です。まず条件に該当するかを確認し、該当しなければ通常の更新サイクルで対応するのが現実的です。
      </p>

      <h3>CVSSが同じ9.2なのに、緊急度が違うのはなぜですか？</h3>
      <p>
        CVSS は「悪用されたらどれだけひどいか」という深刻度の指標で、「悪用されやすいか」や「実際に悪用されているか」を表していないためです。第1波の php2shell は EPSS が 0.99999（全CVE中の最上位）で CISA KEV にも収録済み、つまり実際に悪用された証拠があります。一方、11月公開の7件は KEV 未収録で、EPSS も 0.086 から 0.866 まで幅があります。CVSS・EPSS・KEV・SSVC はそれぞれ別の問いに答える道具なので、組み合わせて判断する必要があります。
      </p>

      <h3>パッチを当てれば、もう安心ですか？</h3>
      <p>
        第1波を長期間未適用だった場合は、安心とは言えません。php2shell は実環境で悪用されていたため、パッチ適用の時点で既に侵入されている可能性があります。パッチは将来の侵入を防ぎますが、過去の侵入を取り消すものではありません。CISA が KEV エントリでフォレンジック調査を求める区分に指定しているのもこのためです。Webシェルの設置痕跡、PHP ワーカープロセスからのシェル起動、見覚えのないファイルや cron の変更などを確認してください。個人データが関わる場合、不正アクセスは件数に関係なく個人情報保護委員会への報告対象（施行規則7条3号）になります。
      </p>

      <h3>PHP 8.1 以前を使っています。どうすればよいですか？</h3>
      <p>
        PHP 8.1 以前はプロジェクトのサポートが終了しており、原則としてセキュリティ修正は提供されません。第1波の php2shell については影響の広さから 7.4・8.0・8.1 向けのバックポートパッチが用意されたと報告されていますが、これは例外的な対応と考えるべきで、今後も同じ扱いが続く保証はありません。サポート対象のブランチへの移行を計画してください。なお 8.2 のセキュリティサポートも2026年12月31日で終了するため、移行先としては 8.3 以上を選んでください。
      </p>

      <h2>おわりに</h2>
      <p>
        2026年秋の PHP の2つの波は、<strong>「Critical」という同じラベルの中に、まったく違う緊急度が同居している</strong>ことを示す良い例でした。
      </p>
      <p>
        第1波の php2shell は、条件を問わず広く該当し、実際に悪用され、CISA が3日＋フォレンジックを課した。第2波は Critical 7件という見出しの派手さに対して、多くは非デフォルト構成が前提で、EPSS も10倍の開きがある。<strong>CVSS だけを見ていると、この違いは見えません。</strong>
      </p>
      <p>
        やることはシンプルです。<strong>まず自分の PHP のバージョンを確認し、第1波の修正が入っているかを見る。</strong>入っていなければ、そこが最優先で、かつ侵害の確認も必要です。入っていれば、第2波は条件を確認したうえで通常の更新サイクルに乗せれば足ります。
      </p>
      <p>
        そして今日やっておく価値があるのが、<strong>PHP 8.2 のサポートが2026年12月31日で切る</strong>という事実の確認です。次に同じ規模の緊急リリースが来たとき、修正版が出ない側に立たないために。
      </p>
    </ArticleLayout>
  );
}
