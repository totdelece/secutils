import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "cissp-guide")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <h2>CISSPとは</h2>
      <p>
        <strong>CISSP（Certified Information Systems Security Professional）</strong>は、非営利組織 <strong>(ISC)²</strong>（International Information System Security Certification Consortium）が認定する、世界で最も権威のある情報セキュリティ資格の一つです。1994年に創設され、現在（2025年時点）で世界180以上の国に16万人以上の認定者がいます。
      </p>
      <p>
        セキュリティのマネジメントからアーキテクチャ、運用まで幅広い知識体系を問う試験で、「セキュリティ全般を深く理解した管理職・上級エンジニア向けの資格」という位置づけです。取得には実務経験が必要なため、若手エンジニアが最初に目指す資格というよりは、セキュリティキャリアの集大成として取得するものと考えると適切です。
      </p>

      <h2>🆕 2027年4月15日から試験要綱が変わります</h2>
      <p>
        ISC2 は <strong>2026年11月24日</strong>、<strong>2027年4月15日から新しい試験要綱（Exam Outline）に切り替わる</strong>と発表しました。<strong>それまでに受験する方は、現行の要綱（2024年4月15日施行）で準備して問題ありません。</strong>
      </p>
      <p>
        変更点は<strong>ドメイン構成ではなく比率</strong>です。8ドメインという枠組みは維持されます。
      </p>
      <table>
        <thead>
          <tr>
            <th>ドメイン</th>
            <th>現行</th>
            <th>2027年4月15日〜</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              1. セキュリティとリスク管理<br />
              <span className="text-[12px]">（<strong>Security Governance and Risk Management</strong> に改称）</span>
            </td>
            <td>16%</td>
            <td><strong>13.6%</strong></td>
          </tr>
          <tr><td>2. 資産のセキュリティ</td><td>10%</td><td><strong>12%</strong></td></tr>
          <tr><td>3. セキュリティアーキテクチャとエンジニアリング</td><td>13%</td><td>12.8%</td></tr>
          <tr><td>4. 通信とネットワークのセキュリティ</td><td>13%</td><td>12.8%</td></tr>
          <tr><td>5. IDとアクセスの管理（IAM）</td><td>13%</td><td>13.6%</td></tr>
          <tr><td>6. セキュリティの評価とテスト</td><td>12%</td><td>11.2%</td></tr>
          <tr><td>7. セキュリティの運用</td><td>13%</td><td>12.8%</td></tr>
          <tr><td>8. ソフトウェア開発セキュリティ</td><td>10%</td><td><strong>11.2%</strong></td></tr>
        </tbody>
      </table>
      <p>
        <strong>最大の変化はドメイン1です。</strong>16% から 13.6% へ下がり、名称も「Security and Risk Management」から「Security Governance and Risk Management」に変わります。代わりに<strong>資産のセキュリティ（10%→12%）とソフトウェア開発セキュリティ（10%→11.2%）が上がり</strong>、IAM もわずかに増えます。
      </p>
      <p>
        <strong>※ 注意：</strong>ISC2 の発表記事の本文は「ドメイン1が減り、資産のセキュリティとソフトウェア開発セキュリティが増える」としか書いていませんが、<strong>同じ記事の表では IAM（ドメイン5）も 13%→13.6% に増えています</strong>。本記事では表の数値を採用しました。
      </p>
      <p>
        実務的な判断としては、<strong>2027年4月14日までに受験するなら現行要綱のまま</strong>、それ以降なら新要綱の PDF を ISC2 公式で確認してから教材を選んでください。比率の変化は数ポイント規模なので、学習の軸を大きく変える必要はありません。
      </p>

      <h2>CISSPの8つのドメイン（現行要綱）</h2>
      <p>
        CISSP の出題範囲は <strong>CBK（Common Body of Knowledge）</strong>と呼ばれる知識体系に基づく8ドメインで構成されます。<strong>2024年4月15日施行の現行要綱</strong>は以下の通りです（2027年4月15日からは上の表の比率に変わります）。
      </p>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>ドメイン名</th>
            <th>出題比率</th>
            <th>主な内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>セキュリティとリスク管理</td>
            <td>16%</td>
            <td>ガバナンス・法律・倫理・リスク評価・BCP/DR</td>
          </tr>
          <tr>
            <td>2</td>
            <td>資産セキュリティ</td>
            <td>10%</td>
            <td>情報分類・所有権・プライバシー保護・データ管理</td>
          </tr>
          <tr>
            <td>3</td>
            <td>セキュリティアーキテクチャとエンジニアリング</td>
            <td>13%</td>
            <td>設計原則・暗号化・物理セキュリティ・脆弱性</td>
          </tr>
          <tr>
            <td>4</td>
            <td>通信とネットワークセキュリティ</td>
            <td>13%</td>
            <td>OSI/TCP-IP・プロトコル・VPN・ファイアウォール</td>
          </tr>
          <tr>
            <td>5</td>
            <td>IDおよびアクセス管理（IAM）</td>
            <td>13%</td>
            <td>認証・認可・アクセス制御モデル・ID管理</td>
          </tr>
          <tr>
            <td>6</td>
            <td>セキュリティアセスメントとテスト</td>
            <td>12%</td>
            <td>脆弱性評価・ペネトレーションテスト・監査</td>
          </tr>
          <tr>
            <td>7</td>
            <td>セキュリティ運用</td>
            <td>13%</td>
            <td>インシデント対応・フォレンジック・BCP・ログ管理</td>
          </tr>
          <tr>
            <td>8</td>
            <td>ソフトウェア開発セキュリティ</td>
            <td>10%</td>
            <td>セキュアコーディング・SDLCセキュリティ・APIセキュリティ</td>
          </tr>
        </tbody>
      </table>
      <p>
        ドメイン1「セキュリティとリスク管理」が出題比率16%と最も高く、ガバナンスやリスク管理の考え方が重視されていることがわかります。日本の技術系資格と異なり、マネジメント視点の問題が多いのがCISSPの特徴です。
      </p>

      <h2>CISSPの難易度</h2>
      <p>
        CISSPが難しいとされる理由は複数あります。
      </p>
      <h3>知識の幅広さ</h3>
      <p>
        8ドメインにわたる幅広い知識が求められます。技術的な内容だけでなく、法律・規制・ガバナンス・倫理・事業継続など、純粋な技術エンジニアが不得意とする分野も含まれます。「一つの専門分野を深く勉強する」のではなく「セキュリティ全般を満遍なく理解する」勉強が必要です。
      </p>
      <h3>思考の転換が必要</h3>
      <p>
        CISSPでは「マネージャー・CISO としての視点」が求められます。「最も安全な方法は何か」ではなく「ビジネスリスクと費用対効果のバランスを取った最善の方法は何か」という思考が必要です。技術的に正しくても、ビジネス観点では誤りになる選択肢が多いです。
      </p>
      <h3>実務経験要件</h3>
      <p>
        試験合格後に実務経験の審査があります。ただし試験に合格することは難しいため、まず試験合格を目指すことが優先です。
      </p>

      <h2>必要な実務経験</h2>
      <p>
        CISSP の取得には <strong>8ドメインのうち2つ以上の分野で通算5年以上の有給実務経験</strong>が必要です。ただし例外があります。
      </p>
      <table>
        <thead>
          <tr>
            <th>条件</th>
            <th>必要な経験年数</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>標準</td>
            <td>5年（8ドメインのうち2つ以上）</td>
          </tr>
          <tr>
            <td>4年制大学の学位保有</td>
            <td>4年</td>
          </tr>
          <tr>
            <td>(ISC)²認定の追加資格保有（CompTIA Security+など）</td>
            <td>4年</td>
          </tr>
        </tbody>
      </table>
      <h3>Associate of (ISC)² — 経験なしでも試験を受けられる</h3>
      <p>
        実務経験がなくても CISSP 試験を受験できます。合格後は <strong>Associate of (ISC)²</strong> として認定され、<strong>6年以内に実務経験を証明</strong>できれば正式な CISSP に昇格できます。学生や未経験者にとっては「先に試験に合格しておく」という戦略が有効です。
      </p>

      <h2>勉強時間の目安</h2>
      <p>
        受験者のバックグラウンドによって大きく異なりますが、一般的な目安は以下の通りです。
      </p>
      <table>
        <thead>
          <tr>
            <th>バックグラウンド</th>
            <th>目安勉強時間</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>セキュリティ実務経験5年以上・幅広い知識あり</td>
            <td>150〜250時間</td>
          </tr>
          <tr>
            <td>IT実務経験あり・セキュリティ特化ではない</td>
            <td>250〜400時間</td>
          </tr>
          <tr>
            <td>IT経験が少ない・初めて体系学習する</td>
            <td>400〜600時間</td>
          </tr>
        </tbody>
      </table>
      <p>
        毎日2時間学習するとして、150時間なら約2.5ヶ月、400時間なら約7ヶ月の計算です。
      </p>
      <h3>おすすめの参考書・学習リソース</h3>
      <ul>
        <li>
          <strong>Official (ISC)² CISSP Study Guide（英語）</strong>: 公式テキスト。最も網羅的だが英語のみ。全体把握に使いつつ、苦手分野を深掘りする形で活用します。
        </li>
        <li>
          <strong>CISSP 公式問題集（日本語版あり）</strong>: (ISC)² 公式の演習問題集。問題の「癖」に慣れるために必須。
        </li>
        <li>
          <strong>Mike Chapple / David Seidl 著 "CISSP Study Guide"（Sybex）</strong>: 受験者に人気のサードパーティテキスト。解説がわかりやすい。
        </li>
        <li>
          <strong>Prabh Nair の YouTube チャンネル（英語）</strong>: 無料で各ドメインを動画解説。理解の補完に効果的。
        </li>
      </ul>

      <h2>日本語試験について（形式が変わりました）</h2>
      <p>
        CISSP は日本語でも受験できます。そして<strong>ここは古い情報が大量に残っている箇所</strong>なので、先に結論を書きます。
      </p>
      <p>
        <strong>ISC2 公式の試験要綱は現在「CISSP 試験はすべての試験で CAT（Computerized Adaptive Testing）を使用する」と明記しています。</strong>対応言語は中国語・英語・ドイツ語・日本語・スペイン語です。
      </p>
      <p>
        <strong>つまり「日本語は250問・6時間の線形試験」という説明は、現在は当てはまりません。</strong>かつてはそうでしたが、すでに全言語が CAT に統一されています。本記事でも以前は旧情報を掲載していたため、公式要綱に基づいて訂正しました。
      </p>
      <table>
        <thead>
          <tr>
            <th>項目</th>
            <th>現行（日本語・英語とも共通）</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>形式</td>
            <td><strong>CAT（適応型）</strong>／全言語共通</td>
          </tr>
          <tr>
            <td>問題数</td>
            <td><strong>100〜150問</strong></td>
          </tr>
          <tr>
            <td>試験時間</td>
            <td><strong>3時間</strong></td>
          </tr>
          <tr>
            <td>合格点</td>
            <td>1000点満点中 <strong>700点</strong></td>
          </tr>
          <tr>
            <td>対応言語</td>
            <td>中国語・英語・ドイツ語・<strong>日本語</strong>・スペイン語<br />（中国語は実施時期が限定）</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>問題数の範囲も変わっています。</strong>以前は「125〜175問」と案内されていましたが、現行の公式要綱は <strong>100〜150問</strong>です。ネット上には旧情報が多く残っているので、受験計画は公式要綱で確認してください。
      </p>
      <p>
        CAT は正解の状況に応じて次の問題の難易度が変わる適応型テストです。<strong>「日本語だから6時間拘束される」という心配はもう不要</strong>ですが、3時間で100〜150問を判断し切る集中力は必要です。
      </p>
      <p>
        受験料は、ISC2 の価格ページでは<strong>アジア太平洋地域を含めて US$749</strong>と案内されています（EMEA は EUR、英国は GBP の別建て）。再スケジュールは US$50、キャンセルは US$100 です。<strong>円建ての金額は為替と改定で動くため、申し込み前に公式でご確認ください。</strong>
      </p>

      <h2>CISSP・情報処理安全確保支援士・CompTIA Security+ の比較</h2>
      <table>
        <thead>
          <tr>
            <th>観点</th>
            <th>CISSP</th>
            <th>情報処理安全確保支援士</th>
            <th>CompTIA Security+</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>主催</td>
            <td>(ISC)²（国際）</td>
            <td>IPA（日本）</td>
            <td>CompTIA（国際）</td>
          </tr>
          <tr>
            <td>難易度</td>
            <td>高（実務経験5年必要）</td>
            <td>中〜高</td>
            <td>低〜中（入門向け）</td>
          </tr>
          <tr>
            <td>実務経験要件</td>
            <td>5年必須</td>
            <td>不要</td>
            <td>不要</td>
          </tr>
          <tr>
            <td>国際通用性</td>
            <td>非常に高い</td>
            <td>主に国内</td>
            <td>高い</td>
          </tr>
          <tr>
            <td>更新</td>
            <td>3年サイクル（CPE取得＋年次維持手数料）</td>
            <td>3年ごと（更新講習）</td>
            <td>3年ごと（CEU 50単位）</td>
          </tr>
          <tr>
            <td>向いている人</td>
            <td>CISO・上級セキュリティ管理職・グローバル展開</td>
            <td>国内でのセキュリティキャリア証明</td>
            <td>IT技術者のセキュリティ入門</td>
          </tr>
        </tbody>
      </table>
      <p>
        国内のセキュリティ担当者として働く場合は情報処理安全確保支援士が有効で、グローバル展開やコンサルタント・CISO・外資系企業を目指す場合は CISSP が強い武器になります。まず Security+ または情報処理安全確保支援士で基礎を固め、実務経験を積んでから CISSP に挑戦するキャリアパスが一般的です。
      </p>

      <h2>実体験：CISSPを検討してみて感じたこと</h2>
      <p>
        基本情報、応用情報、情報処理安全確保支援士と取得してきたので、その次の資格としてCISSPも一度調べたことがあります。ただ、CISSPは日本の情報処理技術者試験とは違って、受験するために一定の実務経験が求められることや、受験料もかなり高いので、今すぐ受けるというところまでは考えていません。
      </p>
      <p>
        また、CISSPは単純にセキュリティの技術知識だけを問う資格ではなく、セキュリティマネジメントやリスク管理、ガバナンスなど、かなり広い範囲を扱うという点も印象的でした。支援士までは「セキュリティ技術を深く勉強する」という感覚が強かったのですが、CISSPは技術だけでなく<strong>組織としてセキュリティをどう管理するか</strong>という視点が強いので、そこは違う難しさがあると感じています。今すぐ取得する予定はありませんが、今後セキュリティの仕事を続けて実務経験を積んだら、挑戦してみたい資格の一つです。
      </p>

      <h2>CISSP取得後の維持管理</h2>
      <p>
        CISSP は取得後の維持管理も重要です。
      </p>
      <ul>
        <li>
          <strong>継続教育（CPE）</strong>：3年間の認定サイクルの中で CPE（継続教育単位）を取得し続ける必要があります。セキュリティカンファレンス参加・ウェビナー受講・記事執筆・教育活動などが対象です
        </li>
        <li>
          <strong>年次維持手数料（AMF）</strong>：認定を維持するために毎年支払いが必要です
        </li>
        <li>
          <strong>倫理規定</strong>：ISC2 の倫理規定（Code of Ethics）を遵守する義務があります
        </li>
      </ul>
      <p>
        <strong>⚠️ CPE の必要単位数と AMF の金額について。</strong>本記事では<strong>具体的な数値を記載していません。</strong>以前は「3年で120時間・年会費$125」と書いていましたが、記事更新時に ISC2 の公開ページで裏取りを試みたところ、<strong>該当ページが見つからず（404）、確認できませんでした</strong>。ISC2 は AMF を認定横断で統合するなどの変更を行っており、<strong>金額や単位数は改定されています。</strong>
      </p>
      <p>
        ネット上には古い数値が大量に残っているので、<strong>維持コストは必ず ISC2 の公式ページまたは会員ダッシュボードでご確認ください。</strong>裏取りできない数値を載せるより、確認先を示すほうが誠実だと判断しました。
      </p>

      <h2>よくある質問</h2>
      <h3>CISSPを取得するのに必要な実務経験はどのくらいですか？</h3>
      <p>
        8ドメインのうち2つ以上の分野で5年以上の有給実務経験が必要です。4年制大学の学位または (ISC)² が認定する資格（CompTIA Security+ など）を持っている場合は4年でOKです。実務経験がなくても試験に合格して Associate of (ISC)² になり、6年以内に経験を積んで昇格できます。
      </p>

      <h3>CISSPの試験は日本語で受けられますか？</h3>
      <p>
        はい、日本語で受験できます。かつて日本語は線形形式（250問・6時間）でしたが、<strong>現在は違います</strong>。ISC2 公式の試験要綱は「CISSP 試験はすべての試験で CAT を使用する」と明記しており、<strong>日本語も英語と同じ CAT 形式・100〜150問・3時間・1000点満点中700点合格</strong>です。ネット上には旧情報が多く残っているので注意してください。
      </p>

      <h3>CISSPの難易度と合格率はどのくらいですか？</h3>
      <p>
        (ISC)² は合格率を公表していません。受験者の体感では60〜70%程度と言われています。ただし受験者はすでに実務経験5年以上のプロフェッショナルが中心なので、実質的な難易度は高いです。
      </p>

      <h3>CISSPの勉強時間はどのくらい必要ですか？</h3>
      <p>
        セキュリティ実務経験者で200〜300時間、広範な知識が必要な場合は300〜500時間が目安です。8ドメインにわたる幅広い知識が問われます。
      </p>

      <h3>情報処理安全確保支援士とCISSPはどちらが難しいですか？</h3>
      <p>
        一般的に CISSP の方が難しいとされています。実務経験要件・8ドメインの幅広さ・維持コストなど、取得・維持コストが高いです。国内評価では情報処理安全確保支援士、国際評価では CISSP が強みを持ちます。
      </p>

      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>ISC2「CISSP Certification Exam Outline」</strong>（2026年12月確認・現行要綱は2024年4月15日施行）── <strong>「The CISSP exam uses Computerized Adaptive Testing (CAT) for all exams.」</strong>、試験時間3時間、出題数100〜150問、合格点1000点満点中700点、対応言語（中国語・英語・ドイツ語・日本語・スペイン語／中国語は実施時期が限定）
        </li>
        <li>
          <strong>ISC2「CISSP Exam Outline Update」</strong>（2026年11月24日公開）── <strong>2027年4月15日から新要綱に切り替わる</strong>こと、8ドメイン構成は維持されること、各ドメインの新旧比率。ドメイン1が「Security Governance and Risk Management」へ改称され16%→13.6%、資産のセキュリティ10%→12%、ソフトウェア開発セキュリティ10%→11.2%、IAM 13%→13.6% ほか
        </li>
        <li>
          <strong>ISC2「CISSP Experience Requirements」</strong>── 現行要綱の8ドメインのうち2つ以上で通算5年以上のフルタイム実務経験、学位または認定資格で最大1年の免除（免除は1年のみ）、Associate of ISC2 は<strong>6年以内</strong>に5年の経験を得ること。免除対象の認定資格一覧に CompTIA Security+ を含む
        </li>
        <li>
          <strong>ISC2「Exam Pricing」</strong>── CISSP 受験料はアジア太平洋地域を含め <strong>US$749</strong>（EMEA は EUR、英国は GBP の別建て）。再スケジュール US$50、キャンセル US$100
        </li>
        <li>
          <strong>確認できなかった項目</strong>：<strong>年次維持手数料（AMF）の金額と CPE の必要単位数</strong>。ISC2 のポリシー／継続教育の各ページが確認時点で 404 となり、membership ページにも記載がなかったため、<strong>本記事では数値を記載していません</strong>（以前掲載していた「$125／120時間」は裏取りできなかったため削除）
        </li>
      </ul>
      <p>
        試験形式・要綱・料金・維持要件はいずれも改定されます。<strong>ネット上には旧情報（日本語は250問・6時間の線形試験、など）が大量に残っています。</strong>受験や更新の前に、必ず ISC2 公式でご確認ください。
      </p>

      <h2>関連記事</h2>
      <ul>
        <li><a href="/learn/security/sc-exam-guide">情報処理安全確保支援士 勉強方法・合格率</a> — 国内資格の先行ステップとして</li>
        <li><a href="/learn/security/comptia-security-plus-guide">CompTIA Security+ 完全ガイド</a> — 実務経験が不要な入門〜中級の国際資格</li>
        <li><a href="/learn/security/owasp-top-10">OWASP Top 10 入門</a> — ドメイン8（ソフトウェア開発）に直結</li>
        <li><a href="/learn/security/mfa-totp-fido2">MFA・TOTP・FIDO2・Passkey の違い</a> — ドメイン5（IAM）の実践知識</li>
        <li><a href="/learn/security/incident-response-guide">セキュリティインシデント対応手順</a> — ドメイン7（セキュリティ運用）の実践</li>
        <li><a href="/learn/security/http-security-headers">HTTPセキュリティヘッダー詳解</a> — ドメイン3・8に関連</li>
      </ul>
    </ArticleLayout>
  );
}
