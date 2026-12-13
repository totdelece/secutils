import Link from "next/link";
import {
  Checklist,
  KeyPoints,
  ReadingLayout,
  Sources,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";
import { cisspFaqs } from "./faqs";

const article = getArticle("security", "cissp-guide")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={[
        "security-certification-guide",
        "sc-exam-guide",
        "comptia-security-plus-guide",
        "incident-response-guide",
        "mfa-totp-fido2",
        "owasp-top-10",
      ]}
      lede={
        <p>
          CISSP は、ISC2 が認定する情報セキュリティの国際資格です。技術だけでなく、ガバナンスやリスク管理まで8つの分野から出題され、認定には実務経験も必要です。この記事では、試験の形式、出題分野と比率、実務経験の条件、日本語での受験、取得後の維持までを、ISC2 の公式情報で確かめた内容で整理します。2027年4月15日から変わる新しい試験要綱にも触れます。
        </p>
      }
    >
      <KeyPoints>
        <li>
          試験は日本語でも英語でも、CAT（適応型テスト）・100〜150問・3時間で、1000点満点中700点で合格です。「日本語は250問・6時間」という説明は古い情報です。
        </li>
        <li>
          認定には、8つの分野のうち2つ以上で通算5年以上の実務経験が必要です。経験が足りなくても受験はでき、合格後は Associate of ISC2 として6年以内に経験を満たします。
        </li>
        <li>
          2027年4月15日から試験要綱が変わります。8分野の構成はそのままで、比率が変わります。2027年4月14日までに受験するなら、現行の要綱で準備して問題ありません。
        </li>
      </KeyPoints>

      <h2>CISSP とは</h2>
      <p>
        <strong>CISSP（Certified Information Systems Security Professional）</strong>は、米国に本部を置く非営利団体 <strong>ISC2</strong> が認定する資格です。ISC2 は1989年に設立され、CISSP を含む ISC2 の認定資格の保有者と Associate は、合わせて27万人を超えると公表しています。
      </p>
      <p>
        マネジメントからアーキテクチャ、運用まで、セキュリティ全般を幅広く問う試験です。認定に実務経験が必要なため、若手エンジニアが最初に目指す資格というより、セキュリティの経験を積んだ人が、その幅広さを証明するために取る資格と考えると実態に近いでしょう。
      </p>

      <h2>試験の形式</h2>
      <p>
        ISC2 の試験要綱は、CISSP のすべての試験で CAT（Computerized Adaptive Testing）を使うと明記しています。CAT は、それまでの解答状況に応じて次の問題が変わる形式で、日本語の試験も英語と同じ条件です。
      </p>
      <table className="reading-table">
        <caption>表1　CISSP の試験の形式（日本語・英語で共通）</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">形式</th>
            <td data-label="内容">CAT（適応型テスト）</td>
          </tr>
          <tr>
            <th scope="row">問題数</th>
            <td data-label="内容">100〜150問</td>
          </tr>
          <tr>
            <th scope="row">試験時間</th>
            <td data-label="内容">3時間</td>
          </tr>
          <tr>
            <th scope="row">合格点</th>
            <td data-label="内容">1000点満点中700点</td>
          </tr>
          <tr>
            <th scope="row">言語</th>
            <td data-label="内容">中国語・英語・ドイツ語・日本語・スペイン語</td>
          </tr>
          <tr>
            <th scope="row">受験料（アジア太平洋）</th>
            <td data-label="内容">US$749（予約の変更は US$50、キャンセルは US$100）</td>
          </tr>
        </tbody>
      </table>
      <p>
        ネット上には「日本語は250問・6時間の線形試験」「問題数は125〜175問」という説明がまだ多く残っていますが、どちらも以前の情報です。この記事も以前は古い説明を載せていたため、公式の要綱に合わせて訂正しました。受験料は ISC2 の価格表ではドル建てで、円での金額は為替で変わります。
      </p>

      <h2>出題される8つの分野（現行の要綱）</h2>
      <p>
        出題範囲は、CBK（Common Body of Knowledge）と呼ばれる知識体系にもとづく8つの分野（ドメイン）でできています。2024年4月15日から使われている現行の要綱では、比率は次のとおりです。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表2　現行の要綱（2024年4月15日〜）の8分野</caption>
        <thead>
          <tr>
            <th scope="col">分野</th>
            <th scope="col">比率</th>
            <th scope="col">主な内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1. セキュリティとリスク管理</th>
            <td data-label="比率">16%</td>
            <td data-label="主な内容">ガバナンス、法律・倫理、リスク評価、事業継続</td>
          </tr>
          <tr>
            <th scope="row">2. 資産のセキュリティ</th>
            <td data-label="比率">10%</td>
            <td data-label="主な内容">情報の分類、所有者、プライバシー、データの扱い</td>
          </tr>
          <tr>
            <th scope="row">3. セキュリティアーキテクチャとエンジニアリング</th>
            <td data-label="比率">13%</td>
            <td data-label="主な内容">設計原則、暗号、物理セキュリティ、脆弱性</td>
          </tr>
          <tr>
            <th scope="row">4. 通信とネットワークのセキュリティ</th>
            <td data-label="比率">13%</td>
            <td data-label="主な内容">OSI・TCP/IP、プロトコル、VPN、ファイアウォール</td>
          </tr>
          <tr>
            <th scope="row">5. ID とアクセスの管理（IAM）</th>
            <td data-label="比率">13%</td>
            <td data-label="主な内容">認証、認可、アクセス制御のモデル、ID の管理</td>
          </tr>
          <tr>
            <th scope="row">6. セキュリティの評価とテスト</th>
            <td data-label="比率">12%</td>
            <td data-label="主な内容">脆弱性診断、ペネトレーションテスト、監査</td>
          </tr>
          <tr>
            <th scope="row">7. セキュリティの運用</th>
            <td data-label="比率">13%</td>
            <td data-label="主な内容">インシデント対応、フォレンジック、ログの管理、復旧</td>
          </tr>
          <tr>
            <th scope="row">8. ソフトウェア開発のセキュリティ</th>
            <td data-label="比率">10%</td>
            <td data-label="主な内容">セキュアコーディング、開発工程のセキュリティ、API</td>
          </tr>
        </tbody>
      </table>
      <p>
        最も比率が高いのは分野1の「セキュリティとリスク管理」です。日本の技術系の資格と比べると、マネジメントの視点で問う問題が多いのが CISSP の特徴です。分野7のインシデント対応は
        <Link href="/learn/security/incident-response-guide">インシデント対応の手順</Link>
        、分野5の認証は
        <Link href="/learn/security/mfa-totp-fido2">MFA・TOTP・FIDO2 の違い</Link>
        でも詳しく扱っています。
      </p>

      <h2>2027年4月15日からの新しい要綱</h2>
      <p>
        ISC2 は2026年11月24日に、2027年4月15日から新しい試験要綱に切り替えると発表しました。8分野という枠組みは変わらず、変わるのは比率と一部の名前です。それより前に受験する人は、現行の要綱で準備します。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表3　分野ごとの比率の変化</caption>
        <thead>
          <tr>
            <th scope="col">分野</th>
            <th scope="col">現行</th>
            <th scope="col">2027年4月15日から</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1. セキュリティガバナンスとリスク管理（名前が変わる）</th>
            <td data-label="現行">16%</td>
            <td data-label="2027年4月〜">13.6%</td>
          </tr>
          <tr>
            <th scope="row">2. 資産のセキュリティ</th>
            <td data-label="現行">10%</td>
            <td data-label="2027年4月〜">12%</td>
          </tr>
          <tr>
            <th scope="row">3. セキュリティアーキテクチャとエンジニアリング</th>
            <td data-label="現行">13%</td>
            <td data-label="2027年4月〜">12.8%</td>
          </tr>
          <tr>
            <th scope="row">4. 通信とネットワークのセキュリティ</th>
            <td data-label="現行">13%</td>
            <td data-label="2027年4月〜">12.8%</td>
          </tr>
          <tr>
            <th scope="row">5. ID とアクセスの管理（IAM）</th>
            <td data-label="現行">13%</td>
            <td data-label="2027年4月〜">13.6%</td>
          </tr>
          <tr>
            <th scope="row">6. セキュリティの評価とテスト</th>
            <td data-label="現行">12%</td>
            <td data-label="2027年4月〜">11.2%</td>
          </tr>
          <tr>
            <th scope="row">7. セキュリティの運用</th>
            <td data-label="現行">13%</td>
            <td data-label="2027年4月〜">12.8%</td>
          </tr>
          <tr>
            <th scope="row">8. ソフトウェア開発のセキュリティ</th>
            <td data-label="現行">10%</td>
            <td data-label="2027年4月〜">11.2%</td>
          </tr>
        </tbody>
      </table>
      <p>
        いちばん大きな変化は分野1です。名前が「Security and Risk Management」から「Security Governance and Risk Management」に変わり、比率は16%から13.6%に下がります。代わりに、資産のセキュリティ（10%→12%）とソフトウェア開発のセキュリティ（10%→11.2%）が上がります。ISC2 の発表の本文はこの3分野にしか触れていませんが、同じ記事に載っている数値では、IAM も13%から13.6%に上がっています。この記事では数値のほうを載せています。
      </p>
      <p>
        変化はどれも数ポイントなので、学習の軸を大きく変える必要はありません。2027年4月15日以降に受験する場合は、新しい要綱の PDF を ISC2 の公式ページで確認してから教材を選んでください。
      </p>

      <h2>なぜ難しいと言われるのか</h2>
      <h3>範囲が広い</h3>
      <p>
        8つの分野にわたる知識が必要です。技術だけでなく、法律・規制、ガバナンス、倫理、事業継続など、技術者が普段あまり触れない分野も含まれます。1つの専門を深く掘るより、セキュリティ全体をまんべんなく理解する勉強が求められます。
      </p>
      <h3>管理者の視点で答える</h3>
      <p>
        CISSP では、マネージャーや CISO の視点で考えることが求められます。「技術的に最も安全な方法」ではなく、「事業のリスクと費用のバランスをとったうえで最善の方法」を選ぶ問題が多く、技術的には正しくても、事業の観点では正解にならない選択肢がよく出ます。
      </p>
      <h3>合格した後に実務経験の審査がある</h3>
      <p>
        試験に合格しても、それだけでは CISSP になれません。次の節の実務経験の条件を満たしていることを、合格後に申請して認められる必要があります。
      </p>

      <h2>必要な実務経験</h2>
      <p>
        認定には、<strong>8つの分野のうち2つ以上で、通算5年以上のフルタイムの実務経験</strong>が必要です。パートタイムやインターンの経験も数えられます（ISC2 の換算では、パートタイム1,040時間がフルタイム6か月分です）。
      </p>
      <table className="reading-table">
        <caption>表4　必要な実務経験の年数</caption>
        <thead>
          <tr>
            <th scope="col">条件</th>
            <th scope="col">必要な年数</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">標準</th>
            <td data-label="必要な年数">5年（8分野のうち2つ以上）</td>
          </tr>
          <tr>
            <th scope="row">情報系の学士・修士の学位がある</th>
            <td data-label="必要な年数">1年分まで免除され、4年</td>
          </tr>
          <tr>
            <th scope="row">ISC2 が認める資格（CompTIA Security+ など）がある</th>
            <td data-label="必要な年数">1年分まで免除され、4年</td>
          </tr>
        </tbody>
      </table>
      <p>
        ISC2 のページは、学位と資格をそれぞれ「1年分まで」と説明し、「どちらか」で1年を満たせると書いています。両方あるから2年免除、とはならないと考えておくのが安全です。免除の対象になる資格の一覧には、CompTIA Security+ のほか CySA+ なども入っています。
      </p>
      <h3>経験が足りなくても受験はできる</h3>
      <p>
        実務経験が足りなくても、CISSP の試験は受けられます。合格すると <strong>Associate of ISC2</strong> として認定され、<strong>6年以内</strong>に必要な5年の経験を満たせば、正式に CISSP になれます。学生や経験の浅い人は、先に試験に合格しておくという進め方もあります。
      </p>

      <h2>勉強時間の目安と教材</h2>
      <p>
        ISC2 は、公式の学習時間の目安を出していません。下の表は、これまでの経験がどの分野に偏っているかを考えるための、この記事としてのおおまかな見積もりです。
      </p>
      <table className="reading-table">
        <caption>表5　経歴ごとの勉強時間の見積もり（公式の数字ではありません）</caption>
        <thead>
          <tr>
            <th scope="col">これまでの経験</th>
            <th scope="col">見積もり</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">セキュリティの実務経験が長く、幅広い分野に触れてきた</th>
            <td data-label="見積もり">150〜250時間</td>
          </tr>
          <tr>
            <th scope="row">IT の実務経験はあるが、セキュリティが専門ではない</th>
            <td data-label="見積もり">250〜400時間</td>
          </tr>
          <tr>
            <th scope="row">IT の経験が少なく、体系的に学ぶのは初めて</th>
            <td data-label="見積もり">400〜600時間</td>
          </tr>
        </tbody>
      </table>
      <p>
        毎日2時間勉強するとして、150時間なら約2か月半、400時間なら約7か月の計算です。
      </p>
      <h3>教材の選び方</h3>
      <ul>
        <li>
          <strong>公式の試験要綱（Exam Outline）</strong>：どの分野で何が問われるかの一覧です。無料で公開されているので、最初に目を通し、自分の弱い分野を把握します。
        </li>
        <li>
          <strong>公式の教科書（Official Study Guide）</strong>：ISC2 公式の網羅的なテキストで、英語版が中心です。全体をつかみ、苦手な分野を深く読む使い方が向いています。
        </li>
        <li>
          <strong>公式の問題集（Official Practice Tests）</strong>：CISSP 特有の問い方に慣れるために使います。日本語の翻訳版もありますが、原書より版が古い場合があるので、現行の要綱に対応しているかを確認してから選んでください。
        </li>
      </ul>

      <h2>情報処理安全確保支援士・CompTIA Security+ との比較</h2>
      <table className="reading-table reading-table--stack">
        <caption>表6　3つの資格の比較</caption>
        <thead>
          <tr>
            <th scope="col">観点</th>
            <th scope="col">CISSP</th>
            <th scope="col">情報処理安全確保支援士</th>
            <th scope="col">CompTIA Security+</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">認定する団体</th>
            <td data-label="CISSP">ISC2（米国）</td>
            <td data-label="支援士">IPA（日本）</td>
            <td data-label="Security+">CompTIA（米国）</td>
          </tr>
          <tr>
            <th scope="row">難しさ</th>
            <td data-label="CISSP">高い</td>
            <td data-label="支援士">中〜高</td>
            <td data-label="Security+">入門〜中級</td>
          </tr>
          <tr>
            <th scope="row">実務経験</th>
            <td data-label="CISSP">認定に5年（受験は経験なしで可）</td>
            <td data-label="支援士">不要</td>
            <td data-label="Security+">不要</td>
          </tr>
          <tr>
            <th scope="row">通用する範囲</th>
            <td data-label="CISSP">国際的</td>
            <td data-label="支援士">主に国内</td>
            <td data-label="Security+">国際的</td>
          </tr>
          <tr>
            <th scope="row">維持</th>
            <td data-label="CISSP">3年サイクル（継続教育と年会費）</td>
            <td data-label="支援士">3年ごとに登録を更新（期間中にオンライン講習3回と実践講習1回）</td>
            <td data-label="Security+">3年ごと（継続教育50単位など）</td>
          </tr>
          <tr>
            <th scope="row">向いている人</th>
            <td data-label="CISSP">管理職・CISO、海外の取引先や外資系の企業と関わる人</td>
            <td data-label="支援士">国内でセキュリティの専門性を示したい人</td>
            <td data-label="Security+">IT エンジニアのセキュリティ入門</td>
          </tr>
        </tbody>
      </table>
      <p>
        国内でセキュリティ担当として働くなら情報処理安全確保支援士、海外の取引先や外資系企業、コンサルタントや CISO を目指すなら CISSP が強みになります。まず
        <Link href="/learn/security/comptia-security-plus-guide">Security+</Link>
        や
        <Link href="/learn/security/sc-exam-guide">情報処理安全確保支援士</Link>
        で基礎を固め、実務経験を積んでから CISSP に挑戦する、という順番がよく選ばれます。
      </p>

      <h2>取得した後の維持</h2>
      <ul>
        <li>
          <strong>継続教育（CPE）</strong>：3年の認定サイクルの中で、継続教育の単位を取り続ける必要があります。カンファレンスへの参加、ウェビナーの受講、記事の執筆、教える活動などが対象です。
        </li>
        <li>
          <strong>年会費（AMF）</strong>：認定を維持するために、毎年の支払いが必要です。
        </li>
        <li>
          <strong>倫理規定</strong>：ISC2 の倫理規定（Code of Ethics）を守る義務があります。
        </li>
      </ul>
      <p>
        CPE の必要な単位数と年会費の金額は、この記事には載せていません。以前は「3年で120時間・年会費$125」と書いていましたが、更新の際に ISC2 の公開ページで確認できなかったため削除しました。ISC2 は年会費の仕組みを資格をまたいで見直すなど変更を続けているので、維持にかかる費用は ISC2 の公式ページか会員ページで確認してください。
      </p>

      <h2>申し込む前のチェックリスト</h2>
      <Checklist>
        <li>受験日が2027年4月14日以前か、4月15日以降かを決め、使う要綱（現行か新要綱か）を確認した</li>
        <li>試験の形式（CAT・100〜150問・3時間・700点で合格）を公式の要綱で確認した</li>
        <li>自分の実務経験が、8分野のうちどの2つ以上に当てはまるかを書き出した</li>
        <li>経験が5年に足りない場合、学位や資格による1年の免除と、Associate として6年以内に満たす道を確認した</li>
        <li>受験料をドル建ての公式の価格表で確認し、円での金額を見積もった</li>
        <li>教材が、受験する時点の要綱に対応しているかを確認した</li>
      </Checklist>

      <h2>よくある質問</h2>
      {cisspFaqs.map((faq) => (
        <section key={faq.q}>
          <h3>{faq.q}</h3>
          <p>{faq.a}</p>
        </section>
      ))}

      <h2>参考資料</h2>
      <p>
        2026年12月13日に、各ページが公開されていることと、本文に引いた内容を確認しました。試験の形式・要綱・料金・維持の条件はいずれも改定されるため、受験や更新の前に公式のページで確かめてください。
      </p>
      <Sources
        items={[
          {
            title: "CISSP Certification Exam Outline",
            publisher: "ISC2",
            url: "https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline",
            note: "CAT・3時間・100〜150問・700点、対応言語、現行要綱は2024年4月15日から",
          },
          {
            title: "2027 CISSP Exam Outline Update: What Candidates Need to Know",
            publisher: "ISC2（2026年11月24日）",
            url: "https://www.isc2.org/insights/2026/11/cissp-exam-outline-update",
            note: "2027年4月15日からの新要綱と分野ごとの比率",
          },
          {
            title: "CISSP Experience Requirements",
            publisher: "ISC2",
            url: "https://www.isc2.org/certifications/cissp/cissp-experience-requirements",
            note: "5年の実務経験、1年分の免除、Associate の6年",
          },
          {
            title: "ISC2 Exam Pricing",
            publisher: "ISC2",
            url: "https://www.isc2.org/register-for-exam/isc2-exam-pricing",
            note: "アジア太平洋の受験料、予約変更・キャンセルの手数料",
          },
          {
            title: "About ISC2",
            publisher: "ISC2",
            url: "https://www.isc2.org/about",
            note: "設立年と、認定保有者・Associate の人数",
          },
          {
            title: "情報処理安全確保支援士の登録更新",
            publisher: "IPA",
            url: "https://www.ipa.go.jp/jinzai/riss/forriss/koushin.html",
            note: "登録の有効期間3年と、期間中の講習",
          },
        ]}
      />
    </ReadingLayout>
  );
}
