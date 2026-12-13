import Link from "next/link";
import {
  ArticleFaq,
  Checklist,
  KeyPoints,
  OperatorNote,
  ReadingLayout,
  Sources,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "comptia-security-plus-guide")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={[
        "security-certification-guide",
        "sc-exam-guide",
        "cissp-guide",
        "incident-response-guide",
      ]}
      lede={
        <p>
          CompTIA Security+ は、セキュリティの基礎を、特定の製品に依存しない形で体系的に問う国際資格です。2026年11月に新しい版（V8）が出たため、日本語で受けたい人は「どちらの版を受けるか」から決める必要があります。この記事では、その判断材料を先に整理し、続けて試験の形式、出題範囲、学習の進め方、合格後の更新までをまとめます。
        </p>
      }
    >
      <KeyPoints>
        <li>
          日本語で受けるなら、いまは SY0-701（V7）です。日本語版は2027年8月13日まで提供されます。新しい V8（SY0-801）の対応言語は、2026年12月時点で英語だけです。
        </li>
        <li>
          形式はどちらの版も、最大90問・90分・100〜900点のスコアで750点以上が合格です。SY0-701 では「運用」と「脅威・脆弱性」で出題の半分を占めます。
        </li>
        <li>
          随時受験でき、受験に実務経験が要らない点が、情報処理安全確保支援士や CISSP との大きな違いです。合格後は3年ごとの更新が必要です。
        </li>
      </KeyPoints>

      <h2>どちらの版を受けるか：SY0-701 と V8（SY0-801）</h2>
      <p>
        2026年11月17日に、Security+ の新しい版である V8（試験コード SY0-801）の提供が始まりました。CompTIA は現在、V8 を推奨バージョンとしています。ただし、日本語で受けたい人がいますぐ V8 に切り替える必要はありません。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表1　SY0-701 と SY0-801 の違い（2026年12月13日に CompTIA 公式で確認）</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">V7（SY0-701）</th>
            <th scope="col">V8（SY0-801）</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">提供開始</th>
            <td data-label="V7">2023年11月7日（日本語版は2024年4月23日）</td>
            <td data-label="V8">2026年11月17日</td>
          </tr>
          <tr>
            <th scope="row">対応言語</th>
            <td data-label="V7">英語・日本語・ポルトガル語・スペイン語・タイ語</td>
            <td data-label="V8">英語のみ（日本語版の予定は公式に明示されていない）</td>
          </tr>
          <tr>
            <th scope="row">提供終了</th>
            <td data-label="V7">英語版は2027年6月11日、日本語などの翻訳版は2027年8月13日</td>
            <td data-label="V8">提供開始から約3年後の見込み</td>
          </tr>
        </tbody>
      </table>
      <p>判断の目安は次のとおりです。</p>
      <ul>
        <li>
          <strong>日本語で、2027年前半までに受ける</strong>：SY0-701 で問題ありません。この記事の内容がそのまま使えます。
        </li>
        <li>
          <strong>英語で受ける</strong>：V8（SY0-801）を選びます。形式は変わりませんが、出題の比率が変わっています（表3）。
        </li>
        <li>
          <strong>学習を始めるのが2027年後半以降になりそう</strong>：教材を買う前に、V8 の日本語版が出ているかを CompTIA の公式サイトで確認してください。ここを確かめずに教材を買うと、受けられない版の教材になってしまうおそれがあります。
        </li>
      </ul>
      <p>
        なお、取得した認定そのものは3年間有効です。受験した版が提供終了になっても、認定が無効になるわけではありません。
      </p>

      <h2>試験の基本情報（SY0-701）</h2>
      <table className="reading-table">
        <caption>表2　SY0-701 の試験形式</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>問題数</td>
            <td>最大90問（選択式とパフォーマンスベース問題）</td>
          </tr>
          <tr>
            <td>試験時間</td>
            <td>90分</td>
          </tr>
          <tr>
            <td>合格点</td>
            <td>100〜900点のスコアで750点以上</td>
          </tr>
          <tr>
            <td>受験形式</td>
            <td>テストセンター、またはオンライン監督試験</td>
          </tr>
          <tr>
            <td>認定の有効期間</td>
            <td>3年（継続教育で更新）</td>
          </tr>
        </tbody>
      </table>
      <p>
        特徴的なのが、<strong>パフォーマンスベース問題（PBQ）</strong>です。設定画面やログを見て、操作や判断をする形式で、多くの場合は試験の最初に出ます。ここで時間を使いすぎると、後半の選択問題を解ききれません。PBQ はいったんフラグを付けて飛ばし、選択問題を終えてから戻るのが定石とされています。
      </p>
      <p>
        受験料は改定されることがあるため、この記事では金額を載せていません。申し込む前に、CompTIA の公式ストアかピアソン VUE で最新の価格を確認してください。
      </p>

      <h2>出題ドメインと比率</h2>
      <p>
        出題範囲は5つのドメインに分かれています。SY0-701 では「運用（Security operations）」が28%で最も多く、次が「脅威・脆弱性・緩和策」の22%です。用語を覚えるだけでなく、運用の現場でどう判断するかが問われる試験だと分かります。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表3　ドメインごとの出題比率（CompTIA 公式の各版のページより）</caption>
        <thead>
          <tr>
            <th scope="col">ドメイン</th>
            <th scope="col">SY0-701</th>
            <th scope="col">SY0-801</th>
            <th scope="col">主な内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1. 一般的なセキュリティ概念</th>
            <td data-label="SY0-701">12%</td>
            <td data-label="SY0-801">16%</td>
            <td data-label="主な内容">CIA、認証・認可、暗号の基礎、ゼロトラスト、変更管理</td>
          </tr>
          <tr>
            <th scope="row">2. 脅威・脆弱性</th>
            <td data-label="SY0-701">22%</td>
            <td data-label="SY0-801">24%</td>
            <td data-label="主な内容">攻撃者の類型、マルウェア、Web の脆弱性、緩和策</td>
          </tr>
          <tr>
            <th scope="row">3. セキュリティアーキテクチャ</th>
            <td data-label="SY0-701">18%</td>
            <td data-label="SY0-801">19%</td>
            <td data-label="主な内容">ネットワーク設計、クラウド、データ保護、レジリエンス</td>
          </tr>
          <tr>
            <th scope="row">4. セキュリティ運用</th>
            <td data-label="SY0-701">28%</td>
            <td data-label="SY0-801">27%</td>
            <td data-label="主な内容">監視、脆弱性管理、インシデント対応、資産管理、認証の運用</td>
          </tr>
          <tr>
            <th scope="row">5. プログラム管理と監督</th>
            <td data-label="SY0-701">20%</td>
            <td data-label="SY0-801">14%</td>
            <td data-label="主な内容">ガバナンス、リスク管理、第三者リスク、コンプライアンス</td>
          </tr>
        </tbody>
      </table>
      <p>
        SY0-801 では、ドメイン2の名前が「Threats, Vulnerabilities, and Mitigations」から「Threats, Vulnerabilities, and Attacks」に変わりました。比率は、プログラム管理（20%→14%）が減り、一般的な概念（12%→16%）が増えています。出題目標には、AI に関するセキュリティリスクを説明する項目も加わりました。
      </p>
      <p>
        ドメイン5は、試験では米国の規制などが前提になります。考え方自体は日本の制度にも共通するので、実務で使うなら日本の要件と対応づけて理解しておくと役立ちます。
      </p>

      <h2>各ドメインを、このサイトの記事とツールで補う</h2>
      <p>
        出題範囲は広く、参考書だけでは具体的なイメージがつかみにくい項目もあります。参考書で概念を押さえ、ピンとこない項目を次の記事で掘り下げる、という使い方を想定しています。ツールはすべてブラウザ内で動き、入力した内容はサーバーに送られません。
      </p>

      <h3>ドメイン1：一般的なセキュリティ概念</h3>
      <ul>
        <li><Link href="/learn/security/public-key-crypto">公開鍵暗号の基本</Link>：RSA・ECDSA・署名・鍵交換</li>
        <li><Link href="/learn/security/secure-randomness">安全な乱数</Link>：暗号学的な乱数がなぜ必要か</li>
        <li><Link href="/learn/security/zero-trust-security">ゼロトラストとは</Link></li>
        <li><Link href="/learn/security/mfa-totp-fido2">MFA・TOTP・FIDO2 の違い</Link>：認証要素の分類</li>
      </ul>

      <h3>ドメイン2：脅威・脆弱性</h3>
      <ul>
        <li><Link href="/learn/security/owasp-top-10">OWASP Top 10 入門</Link>：Web の脆弱性の全体像</li>
        <li>
          <Link href="/learn/security/ransomware-2026">2026年のランサムウェア</Link>、<Link href="/learn/security/supply-chain-attacks">サプライチェーン攻撃</Link>
        </li>
        <li><Link href="/learn/security/lolbins-living-off-the-land">LOLBins・環境寄生型攻撃</Link>：検知が難しい手口</li>
        <li><Link href="/learn/security/ipa-10-major-threats-2026">情報セキュリティ10大脅威 2026</Link>：脅威の全体像を日本の文脈で</li>
      </ul>

      <h3>ドメイン3：セキュリティアーキテクチャ</h3>
      <ul>
        <li>
          <Link href="/learn/network/firewall-basics">ファイアウォールの基本</Link>、<Link href="/learn/network/vpn-basics">VPN の仕組み</Link>
        </li>
        <li><Link href="/learn/network/https-tls">HTTPS と TLS</Link>：通信の保護</li>
        <li>
          <Link href="/learn/network/cidr-notation">CIDR 表記</Link>：ネットワーク分割の前提。<Link href="/tools/cidr-calculator">CIDR Calculator</Link> で計算を試せます
        </li>
        <li>
          <Link href="/learn/security/http-security-headers">HTTP セキュリティヘッダー</Link>：<Link href="/tools/security-headers">Security Headers Analyzer</Link> で実際のサイトを採点できます
        </li>
      </ul>

      <h3>ドメイン4：セキュリティ運用</h3>
      <ul>
        <li><Link href="/learn/security/incident-response-guide">インシデント対応手順</Link>：検知から復旧までの流れ</li>
        <li><Link href="/learn/security/mitre-attack">MITRE ATT&amp;CK の読み方</Link>：攻撃者の戦術・技術の体系</li>
        <li><Link href="/learn/security/infostealer-session-hijacking">インフォスティーラーとセッション乗っ取り</Link></li>
        <li>
          <Link href="/learn/security/password-hashing">パスワードハッシュの選び方</Link>：<Link href="/tools/password-generator">Password Generator</Link> で強度の考え方も確かめられます
        </li>
      </ul>

      <h3>ドメイン5：プログラム管理と監督</h3>
      <ul>
        <li><Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>：日本の法令の要件</li>
        <li><Link href="/learn/security/japan-security-incidents">国内の主なセキュリティインシデント</Link>：第三者リスクの実例</li>
        <li><Link href="/learn/security/outsourcing-data-breach">委託先からの情報漏えい</Link>：ベンダー管理の観点</li>
      </ul>

      <OperatorNote>
        <p>
          secutils のツールを作る中で、Security+ の出題範囲とほぼ同じ内容を、実装する側から通ってきたと感じています。たとえば <Link href="/tools/password-generator">Password Generator</Link> では、乱数を <code>Math.random()</code> ではなく <code>crypto.getRandomValues</code> で作り、文字の種類を選んだときに特定の文字が出やすくならないよう、rejection sampling で偏りを取り除きました。これはドメイン1の暗号の基礎そのものです。
        </p>
        <p>
          <Link href="/tools/security-headers">Security Headers Analyzer</Link> を作ったときは、CSP や HSTS を採点する基準を決める必要があり、それぞれのヘッダーが何を防ぐのかを整理し直しました。ドメイン3の内容です。採点の基準を自分で決める作業は、暗記とは違う形で知識が定着しました。自分のサイトのヘッダー設定も、このときに見直しています。
        </p>
      </OperatorNote>

      <h2>支援士・CISSP との違い</h2>
      <table className="reading-table reading-table--stack">
        <caption>表4　国内でよく比較される3資格</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">CompTIA Security+</th>
            <th scope="col">情報処理安全確保支援士</th>
            <th scope="col">CISSP</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">位置づけ</th>
            <td data-label="Security+">入門〜中級</td>
            <td data-label="支援士">中級（国内の定番）</td>
            <td data-label="CISSP">上級（管理職・設計者）</td>
          </tr>
          <tr>
            <th scope="row">受験に必要な実務経験</th>
            <td data-label="Security+">不要（推奨はある）</td>
            <td data-label="支援士">不要</td>
            <td data-label="CISSP">認定に5年が必要（免除の条件あり）</td>
          </tr>
          <tr>
            <th scope="row">試験の形式と回数</th>
            <td data-label="Security+">選択式と PBQ・随時受験できる</td>
            <td data-label="支援士">
              科目A（多肢選択式）と科目B（記述式）・年2回（2026年度から CBT 方式）
            </td>
            <td data-label="CISSP">長時間の選択式</td>
          </tr>
          <tr>
            <th scope="row">強み</th>
            <td data-label="Security+">国際的な通用性、受験しやすさ</td>
            <td data-label="支援士">国内での認知度、国内の法制度への対応</td>
            <td data-label="CISSP">グローバルでの評価の高さ</td>
          </tr>
        </tbody>
      </table>
      <p>
        国内で働くなら、支援士のほうが認知度は高いのが実情です。一方で Security+ は、随時受験できて、受験に実務経験も要りません。年2回の試験日を待たずに学習の区切りを付けられるのは、働きながら学ぶ人にとって大きな違いです。
      </p>
      <p>
        なお IPA は、情報処理技術者試験を2027年度から新しい試験制度に移す予定だとしています。支援士を併せて考えている場合は、IPA の最新の案内も確認してください。資格全体の比較は
        <Link href="/learn/security/security-certification-guide">セキュリティ資格の比較・一覧</Link>
        に、それぞれの詳細は
        <Link href="/learn/security/sc-exam-guide">情報処理安全確保支援士の勉強方法</Link>
        と
        <Link href="/learn/security/cissp-guide">CISSP の難易度・勉強時間</Link>
        にまとめています。
      </p>

      <h2>学習の進め方（平日30分から）</h2>
      <p>
        まとまった時間が取れない前提で、区切りやすい進め方を示します。IT の基礎知識がある人なら、合計60〜100時間程度が一つの目安です。
      </p>
      <ol>
        <li>
          <strong>1〜2週目：出題範囲の地図を作る。</strong>CompTIA 公式が配布している試験目標（Exam Objectives）の PDF に一度目を通し、知らない用語に印を付けるだけで構いません。全体の量を最初に把握しておくと、途中で迷いにくくなります。
        </li>
        <li>
          <strong>3〜6週目：ドメイン4と2から始める。</strong>SY0-701 では、運用（28%）と脅威（22%）で全体の半分を占めます。配点の大きいところから固めるのが効率的です。
        </li>
        <li>
          <strong>7〜9週目：残りのドメインを、手を動かしながら学ぶ。</strong>アーキテクチャや概念は、読むだけでは定着しにくい領域です。サブネットを実際に計算する、セキュリティヘッダーを採点してみるなど、入力と出力のある学習に置き換えると記憶に残ります。
        </li>
        <li>
          <strong>10週目以降：模擬試験で時間配分を作る。</strong>90分で最大90問なので、1問あたり1分です。PBQ に時間を取られる前提で、選択問題を素早く解く感覚を作っておきます。
        </li>
      </ol>
      <p>
        手を動かす道具としては、<Link href="/tools/cidr-calculator">CIDR Calculator</Link>（サブネット計算）、<Link href="/tools/security-headers">Security Headers Analyzer</Link>（ヘッダーの採点）、<Link href="/tools/port-reference">Port Number Reference</Link>（ポート番号の確認）、<Link href="/tools/hash-generator">Hash Generator</Link>（ハッシュの出力の変化を見る）が、出題範囲と直接重なります。
      </p>
      <OperatorNote>
        <p>
          ツールを作ってきて言えるのは、「読む」より「作る・試す」に寄せたほうが理解が早いということです。サブネットは計算機を作ってみると桁の意味が腑に落ちますし、ハッシュは文字列を1文字変えて出力がどう変わるかを見るほうが早く分かります。参考書だけで手応えが薄いと感じたら、対象を一つ選んで手を動かしてみてください。
        </p>
      </OperatorNote>

      <h2>合格後：3年ごとの更新</h2>
      <p>
        Security+ は、取ったら終わりの資格ではありません。認定の有効期間は3年で、期限までに更新しないと失効します。
      </p>
      <ul>
        <li>3年の間に、継続教育単位（CEU）を50単位取得し、更新の費用を払う</li>
        <li>CEU は、研修の受講、関連する資格の取得、業務での活動などで積み上げる</li>
        <li>CompTIA の更新用コース（CertMaster CE）を修了して、まとめて満たす方法もある</li>
        <li>上位の CompTIA 資格（CySA+ など）を取ると、下位の Security+ も自動的に更新される</li>
        <li>最新版の試験に合格し直して更新することもできる</li>
      </ul>
      <p>
        期限を過ぎた後の扱いや、更新の費用は変わることがあります。手続きの際は、CompTIA の公式情報を確認してください。
      </p>

      <h2>申し込む前のチェックリスト</h2>
      <Checklist>
        <li>受験する言語を決め、それに合う版（日本語なら SY0-701）を確認した</li>
        <li>受ける版の提供終了日（日本語版の SY0-701 は2027年8月13日）までに受験できる計画になっている</li>
        <li>教材が、受ける版（SY0-701 か SY0-801）に対応している</li>
        <li>受ける版の試験目標（Exam Objectives）の PDF を手元に置いた</li>
        <li>最新の受験料を、CompTIA 公式ストアかピアソン VUE で確認した</li>
        <li>テストセンターかオンライン監督試験か、受験の方法を決めた</li>
        <li>合格後の更新（3年・50 CEU）の方法を把握した</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>
        2026年12月13日に、各ページの記載を確認しました。試験の版の移行は進行中のため、申し込みや教材の購入の前には、必ず公式の最新情報を確認してください。
      </p>
      <Sources
        items={[
          {
            title: "Security+ Certification",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/security/",
            note: "V8 が推奨版であること、SY0-701 の提供終了日",
          },
          {
            title: "Security+ V8",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/security/v8/",
            note: "SY0-801 の提供開始日、対応言語、試験形式、出題比率",
          },
          {
            title: "Security+ V7",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/security/v7/",
            note: "SY0-701 の提供開始日、対応言語、試験形式、出題比率",
          },
          {
            title: "Continuing Education",
            publisher: "CompTIA",
            url: "https://www.comptia.org/en-us/certifications/continuing-education/",
            note: "3年の更新サイクル、CEU、上位資格による更新",
          },
          {
            title: "情報処理安全確保支援士試験",
            publisher: "IPA（情報処理推進機構）",
            url: "https://www.ipa.go.jp/shiken/kubun/sc.html",
            note: "2026年度の実施方式、試験科目と形式、2027年度からの新試験制度の予定",
          },
        ]}
      />
    </ReadingLayout>
  );
}
