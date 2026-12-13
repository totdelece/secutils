import Link from "next/link";
import {
  ArticleFaq,
  Checklist,
  KeyPoints,
  ReadingLayout,
  Sources,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "security-certification-guide")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={[
        "sc-exam-guide",
        "cissp-guide",
        "comptia-security-plus-guide",
        "owasp-top-10",
        "incident-response-guide",
      ]}
      lede={
        <p>
          情報処理安全確保支援士、CISSP、CompTIA Security+、CEH、OSCP、AWS のセキュリティ資格。選択肢は多く、難しさ、費用、受験の条件、評価される場面がそれぞれ違います。資格は目的のための手段なので、何を目指すかで選ぶべきものが変わります。この記事では主要な資格を比べ、自分の立場と目標に合う資格を選ぶための材料を、各資格の公式情報で確かめた内容でまとめます。
        </p>
      }
    >
      <KeyPoints>
        <li>
          国内でセキュリティの専門性を示すなら情報処理安全確保支援士、海外や管理職を目指すなら CISSP、入門で区切りをつけるなら CompTIA Security+、攻撃の実技を示すなら OSCP が軸になります。
        </li>
        <li>
          CISSP は認定に5年の実務経験が必要です。経験を積みながら支援士や Security+ を先に取る順番が組みやすいでしょう。
        </li>
        <li>
          試験の形式や費用は頻繁に変わります。2026年だけでも、支援士の CBT 化、Security+ の新版、CISSP の要綱改定の発表がありました。申し込む前に必ず公式で確認してください。
        </li>
      </KeyPoints>

      <h2>主要な資格の一覧</h2>
      <table className="reading-table reading-table--stack">
        <caption>表1　主要なセキュリティ資格の比較（2026年12月時点）</caption>
        <thead>
          <tr>
            <th scope="col">資格</th>
            <th scope="col">認定する団体</th>
            <th scope="col">実務経験</th>
            <th scope="col">受験料（公式で確認できたもの）</th>
            <th scope="col">評価される場面</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">情報処理安全確保支援士</th>
            <td data-label="団体">IPA（日本）</td>
            <td data-label="実務経験">不要</td>
            <td data-label="受験料">7,500円</td>
            <td data-label="評価">主に国内</td>
          </tr>
          <tr>
            <th scope="row">CISSP</th>
            <td data-label="団体">ISC2（米国）</td>
            <td data-label="実務経験">認定に5年（受験は経験なしで可）</td>
            <td data-label="受験料">US$749（アジア太平洋）</td>
            <td data-label="評価">国際的。管理職・CISO</td>
          </tr>
          <tr>
            <th scope="row">CompTIA Security+</th>
            <td data-label="団体">CompTIA（米国）</td>
            <td data-label="実務経験">不要（2年の実務経験を推奨）</td>
            <td data-label="受験料">公式の価格表で確認</td>
            <td data-label="評価">国際的。入門〜中級</td>
          </tr>
          <tr>
            <th scope="row">CompTIA CySA+</th>
            <td data-label="団体">CompTIA（米国）</td>
            <td data-label="実務経験">不要（SOC や脆弱性分析の約4年を推奨）</td>
            <td data-label="受験料">公式の価格表で確認</td>
            <td data-label="評価">国際的。SOC・分析</td>
          </tr>
          <tr>
            <th scope="row">CEH</th>
            <td data-label="団体">EC-Council</td>
            <td data-label="実務経験">公式で確認</td>
            <td data-label="受験料">公式で確認</td>
            <td data-label="評価">攻撃手法の知識</td>
          </tr>
          <tr>
            <th scope="row">OSCP</th>
            <td data-label="団体">OffSec</td>
            <td data-label="実務経験">不要（実技力が前提）</td>
            <td data-label="受験料">コースと試験のセットで US$1,749</td>
            <td data-label="評価">ペネトレーションテスト</td>
          </tr>
          <tr>
            <th scope="row">AWS Certified Security – Specialty</th>
            <td data-label="団体">Amazon Web Services</td>
            <td data-label="実務経験">IT セキュリティ5年、AWS の保護2年以上を推奨</td>
            <td data-label="受験料">US$300</td>
            <td data-label="評価">AWS 環境</td>
          </tr>
        </tbody>
      </table>
      <p>
        ドル建ての受験料は、円での金額が為替で変わります。受験料のほか、教材やコースの費用もかかります。CompTIA と EC-Council の受験料は、今回の確認で公式の金額を読み取れなかったため、表に載せていません。
      </p>

      <h2>資格ごとの特徴</h2>

      <h3>情報処理安全確保支援士（登録セキスペ）</h3>
      <p>
        <strong>向いている人</strong>：日本国内でセキュリティの仕事を続けたい人、情報システム部門の担当者、法令や取引先の要件に応える必要がある業種の人。
      </p>
      <ul>
        <li>IPA（情報処理推進機構）が実施する国家試験です。2026年度から CBT 方式になり、前期と後期の年2回、決められた期間の中で受験します。</li>
        <li>試験は、科目A-1（多肢選択式・50分・30問）、科目A-2（多肢選択式・40分・25問）、科目B（記述式・150分・4問中2問を解答）で構成されます。以前の「午前I・午前II・午後」という区分は使われていません。</li>
        <li>受験手数料は7,500円（非課税）で、海外の資格と比べて大幅に安く受けられます。合格率などの統計は IPA が公表しており、<Link href="/learn/security/sc-exam-guide">支援士の勉強方法</Link>の記事でまとめています。</li>
        <li>合格後に登録すると「登録セキスペ」になります。登録は3年ごとに更新し、その間にオンライン講習3回と実践講習1回を受ける必要があります。講習には受講料がかかります。登録しなくても、試験に合格したことは示せます。</li>
        <li>IPA は2027年度から新しい試験制度にする予定です。受験する年度の制度を IPA の公式ページで確認してください。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：海外での知名度はほとんどありません。海外の取引先や外資系の企業と関わる仕事では、CISSP のほうが通じやすくなります。
      </p>

      <h3>CISSP</h3>
      <p>
        <strong>向いている人</strong>：セキュリティのマネジメント、CISO を目指す人、外資系の企業や海外と関わる仕事をする人。
      </p>
      <ul>
        <li>ISC2 が認定する国際資格で、8つの分野（セキュリティとリスク管理、ID とアクセスの管理、ソフトウェア開発のセキュリティなど）から幅広く出題されます。</li>
        <li>試験は日本語・英語とも CAT（適応型テスト）で、100〜150問・3時間、1000点満点中700点で合格です。「日本語は250問・6時間」という説明は古い情報です。</li>
        <li>認定には、8分野のうち2つ以上で通算5年以上の実務経験が必要です。経験が足りなくても受験はでき、合格後は Associate of ISC2 として6年以内に経験を満たします。</li>
        <li>認定の維持には、継続教育（CPE）と年会費が必要です。必要な単位数と年会費の金額は ISC2 の公式で確認してください。</li>
        <li>2027年4月15日から試験要綱が変わります。8分野の構成は同じで、比率が変わります。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：費用が高く、維持にも費用がかかります。マネジメント寄りの試験なので、手を動かす技術力は別に身につける必要があります。詳しくは<Link href="/learn/security/cissp-guide">CISSP の記事</Link>にまとめています。
      </p>

      <h3>CompTIA Security+</h3>
      <p>
        <strong>向いている人</strong>：セキュリティをこれから学ぶ人、IT エンジニアとして知識を補いたい人、海外の資格で区切りをつけたい人。
      </p>
      <ul>
        <li>セキュリティの基礎から中級までを扱う国際資格です。最大90問（選択問題とパフォーマンスベース問題）を90分で解き、100〜900のスコアで750以上が合格です。</li>
        <li>2026年11月17日に新版の V8（SY0-801）が始まり、CompTIA は V8 を推奨しています。V8 は英語のみで、日本語で受けられるのは V7（SY0-701）です。V7 の日本語版は2027年8月13日に提供が終わる予定です。</li>
        <li>認定は3年ごとに更新し、継続教育で50 CEU を取得するか、上位の資格や最新版の試験に合格して更新します。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：国内での認知度は支援士より低いです。出題は米国の法規制を前提にしているので、国内の法令は別に押さえる必要があります。詳しくは<Link href="/learn/security/comptia-security-plus-guide">CompTIA Security+ の記事</Link>にまとめています。
      </p>

      <h3>CEH（Certified Ethical Hacker）</h3>
      <p>
        <strong>向いている人</strong>：攻撃者の手法を体系的に学びたい人、ペネトレーションテストに興味がある人。
      </p>
      <ul>
        <li>EC-Council が認定する資格で、偵察、スキャン、ソーシャルエンジニアリングなど、攻撃の手法を体系的に扱います。</li>
        <li>知識を問う試験が中心とされます。試験の形式、受験料、受験の条件は、EC-Council の公式ページで確認してください（今回は公式ページを読み取れず、数値を確認できませんでした）。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：知識の試験が中心なので、実際に侵入できる技術の証明としては、実技試験の OSCP のほうが評価されやすい傾向があります。
      </p>

      <h3>OSCP</h3>
      <p>
        <strong>向いている人</strong>：ペネトレーションテスター、レッドチーム、攻撃の実技を証明したい人。
      </p>
      <ul>
        <li>OffSec が提供する PEN-200 コースに対応する資格です。試験は24時間の監視付きの実技試験で、複数のマシンに実際に侵入します。</li>
        <li>現在の試験に合格すると、OSCP+ という認定になります。OSCP+ は発行から3年で失効し、再認定の試験や上位の試験、継続教育で更新します。従来の OSCP には有効期限がありません。「一度取れば更新不要」は、OSCP+ には当てはまりません。</li>
        <li>費用は、90日間のコース受講と試験1回のセットで US$1,749 です。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：難しく、取得までに時間がかかります。マネジメントの仕事を目指す人には向きません。
      </p>

      <h3>AWS Certified Security – Specialty</h3>
      <p>
        <strong>向いている人</strong>：クラウドエンジニア、AWS 環境のセキュリティ担当。
      </p>
      <ul>
        <li>AWS のセキュリティサービス（IAM、KMS、CloudTrail、GuardDuty、Security Hub など）の知識を示す専門資格です。</li>
        <li>試験は170分・65問（単一選択または複数選択）、受験料は US$300 で、日本語でも受けられます。認定の有効期間は3年です。</li>
        <li>AWS は、IT セキュリティの経験5年と、AWS のワークロードを保護する実務経験2年以上を推奨しています。</li>
      </ul>
      <p>
        <strong>弱いところ</strong>：AWS に特化しているので、Azure や Google Cloud には別の資格が必要です。
      </p>

      <h2>立場別のおすすめの順番</h2>
      <table className="reading-table">
        <caption>表2　立場別のおすすめの順番</caption>
        <thead>
          <tr>
            <th scope="col">立場</th>
            <th scope="col">おすすめの順番</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">未経験・IT の入門</th>
            <td>CompTIA Security+ → 情報処理安全確保支援士</td>
          </tr>
          <tr>
            <th scope="row">IT の経験があり、セキュリティに移りたい</th>
            <td>情報処理安全確保支援士 → 実務経験を積んで CISSP</td>
          </tr>
          <tr>
            <th scope="row">セキュリティの実務者</th>
            <td>CISSP（マネジメント志向）、または OSCP（技術志向）</td>
          </tr>
          <tr>
            <th scope="row">クラウドエンジニア</th>
            <td>AWS の基礎的な認定 → AWS Certified Security – Specialty</td>
          </tr>
          <tr>
            <th scope="row">ペネトレーションテストの専門家を目指す</th>
            <td>CompTIA Security+ または CEH → OSCP</td>
          </tr>
          <tr>
            <th scope="row">管理職・CISO を目指す</th>
            <td>情報処理安全確保支援士 → CISSP → CISM（ISACA）</td>
          </tr>
        </tbody>
      </table>
      <p>
        CISM は ISACA が認定するセキュリティマネジメントの資格です。認定には、CISM の4つの分野のうち3つ以上にわたる、5年以上の実務経験が必要です。
      </p>

      <h2>費用対効果の考え方</h2>
      <ul>
        <li>
          <strong>国内の資格から始める</strong>：情報処理安全確保支援士は受験手数料が7,500円と安く、国内での評価も高いので、費用対効果の大きい選択肢です。
        </li>
        <li>
          <strong>CISSP は実務経験が先</strong>：経験が少ないうちに CISSP の勉強に時間をかけても、認定には経験が必要です。経験を積みながら支援士を取り、CISSP は数年後の目標にすると組み立てやすくなります。
        </li>
        <li>
          <strong>英語力も投資の対象</strong>：海外の資格では、英語で学び、英語で受ける場面が増えます（Security+ の新版のように英語のみの試験もあります）。英語で技術文書を読む習慣を先に作ると、選択肢が広がります。
        </li>
        <li>
          <strong>資格より手を動かす経験</strong>：資格は知識を証明する手段です。CTF（Capture The Flag）や TryHackMe、Hack The Box のような実践的な学習と組み合わせると、資格の価値が上がります。
        </li>
      </ul>

      <h2>申し込む前のチェックリスト</h2>
      <Checklist>
        <li>資格を取る目的（国内での評価、海外、管理職、攻撃の実技、クラウド）を1つに絞った</li>
        <li>受験の条件と、認定に必要な実務経験を公式で確認した</li>
        <li>受験する時点の試験の版（新版か旧版か）と、日本語で受けられるかを確認した</li>
        <li>受験料と教材の費用を、円で見積もった</li>
        <li>取得した後の更新の条件（継続教育、講習、有効期限）と、その費用を確認した</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>
        2026年12月13日に、各ページが公開されていることと、本文に引いた内容を確認しました。CEH の公式ページはこの日に読み取れなかったため、CEH の数値は載せていません。
      </p>
      <Sources
        items={[
          {
            title: "情報処理安全確保支援士試験",
            publisher: "IPA",
            url: "https://www.ipa.go.jp/shiken/kubun/sc.html",
            note: "科目A-1・A-2・B の試験時間と出題形式",
          },
          {
            title: "スケジュール、手数料など",
            publisher: "IPA",
            url: "https://www.ipa.go.jp/shiken/mousikomi/schedule.html",
            note: "2026年度の CBT 方式、受験手数料7,500円",
          },
          {
            title: "情報処理安全確保支援士の登録更新",
            publisher: "IPA",
            url: "https://www.ipa.go.jp/jinzai/riss/forriss/koushin.html",
          },
          {
            title: "CISSP Certification Exam Outline",
            publisher: "ISC2",
            url: "https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline",
          },
          {
            title: "ISC2 Exam Pricing",
            publisher: "ISC2",
            url: "https://www.isc2.org/register-for-exam/isc2-exam-pricing",
          },
          {
            title: "CompTIA Security+ V8",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/security/v8/",
          },
          {
            title: "CompTIA CySA+ V4",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/cybersecurity-analyst/v4/",
          },
          {
            title: "PEN-200: Penetration Testing with Kali Linux",
            publisher: "OffSec",
            url: "https://www.offsec.com/courses/pen-200/",
            note: "24時間の試験、OSCP+ の有効期限",
          },
          {
            title: "90-Day Course & Cert Exam Bundle",
            publisher: "OffSec",
            url: "https://www.offsec.com/products/90-day-bundle/",
          },
          {
            title: "AWS Certified Security – Specialty",
            publisher: "Amazon Web Services",
            url: "https://aws.amazon.com/certification/certified-security-specialty/",
          },
          {
            title: "Get CISM Certified",
            publisher: "ISACA",
            url: "https://www.isaca.org/credentialing/cism/get-cism-certified",
          },
        ]}
      />
    </ReadingLayout>
  );
}
