import Link from "next/link";
import {
  Checklist,
  KeyPoints,
  OperatorNote,
  ReadingLayout,
  Sources,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";
import { incidentResponseFaqs } from "./faqs";

const article = getArticle("security", "incident-response-guide")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={[
        "personal-data-breach-report",
        "ransomware-2026",
        "mitre-attack",
        "infostealer-session-hijacking",
        "lolbins-living-off-the-land",
        "zero-trust-security",
      ]}
      lede={
        <p>
          インシデントが起きてから「誰が何をするか」を考え始めると、対応は必ず遅れます。この記事では、米国 NIST のインシデント対応ガイド SP 800-61 をもとに、準備から事後の振り返りまでの手順を、実務で使える形で整理します。発生直後に確認する初動のチェックリストと、報告書のひな形も載せています。
        </p>
      }
    >
      <KeyPoints>
        <li>
          手順は「準備 → 検知・分析 → 封じ込め → 根絶 → 復旧 → 事後活動」の6段階で考えます。成否を最も左右するのは、発生前の準備です。
        </li>
        <li>
          感染した端末の電源をすぐに切るのは、場合によって逆効果です。メモリ上の証拠が消えるため、先に証拠を保全し、ネットワークからの隔離で被害の拡大を止めます。
        </li>
        <li>
          個人データの漏えい等では、個人情報保護委員会への報告が必要です。期限は「72時間」ではなく、速報は速やかに（目安は概ね3〜5日以内）、確報は30日以内（不正の目的が疑われる場合は60日以内）です。
        </li>
      </KeyPoints>

      <h2>セキュリティインシデントとは</h2>
      <p>
        <strong>セキュリティインシデント</strong>とは、組織の情報システムの機密性・完全性・可用性を損なう事象のことです。マルウェア感染、不正アクセス、情報漏えい、DDoS 攻撃、フィッシングの被害など、形はさまざまです。
      </p>
      <p>
        何をすべきかが事前に決まっていない組織では、発生時に担当者が混乱し、対応が遅れて被害が広がります。この記事は、NIST の SP 800-61 に沿って手順を説明します。SP 800-61 は2025年4月に Rev.3 へ改訂され、2012年の Rev.2 を置き換えました。現場の手順書では今も Rev.2 の段階モデルがよく使われているため、手順の説明はその段階に沿って行い、Rev.3 で何が変わったかは次の節で整理します。
      </p>

      <h2>インシデント対応の6つの段階</h2>
      <p>
        Rev.2 は、インシデント対応の流れを「準備」「検知・分析」「封じ込め・根絶・復旧」「事後活動」の4段階で示していました。この記事では、実務で担当や判断が分かれやすい3番目を「封じ込め」「根絶」「復旧」の3つに分け、6段階で説明します。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表1　インシデント対応の6段階</caption>
        <thead>
          <tr>
            <th scope="col">段階</th>
            <th scope="col">主な目的</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1. 準備（Preparation）</th>
            <td data-label="目的">チーム・手順・ツールを事前に整える</td>
          </tr>
          <tr>
            <th scope="row">2. 検知・分析（Detection &amp; Analysis）</th>
            <td data-label="目的">インシデントを見つけ、深刻度を評価する</td>
          </tr>
          <tr>
            <th scope="row">3. 封じ込め（Containment）</th>
            <td data-label="目的">被害の拡大を止める</td>
          </tr>
          <tr>
            <th scope="row">4. 根絶（Eradication）</th>
            <td data-label="目的">攻撃者の足場やマルウェアを取り除く</td>
          </tr>
          <tr>
            <th scope="row">5. 復旧（Recovery）</th>
            <td data-label="目的">安全な状態で業務を再開する</td>
          </tr>
          <tr>
            <th scope="row">6. 事後活動（Post-Incident Activity）</th>
            <td data-label="目的">原因を分析し、再発防止策を実施する</td>
          </tr>
        </tbody>
      </table>

      <h2>2025年の改訂（Rev.3）で何が変わったか</h2>
      <p>
        Rev.3 の正式な名前は「Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile」です。インシデント対応を独立した循環としてではなく、組織のサイバーセキュリティリスク管理全体の一部として位置づけ直しました。NIST はその理由を、Rev.2 の当時はインシデントが比較的まれで範囲も狭く、1〜2日で対応と復旧が終わることが多かったが、現在は状況が大きく変わったためと説明しています。
      </p>
      <p>
        Rev.3 のモデルは、NIST サイバーセキュリティフレームワーク（CSF）2.0 の6つの機能に沿っています。Rev.2 の段階との対応は次のとおりです（Rev.3 の Table 1 より）。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表2　Rev.2 の段階と、Rev.3 で対応する CSF 2.0 の機能</caption>
        <thead>
          <tr>
            <th scope="col">Rev.2 の段階</th>
            <th scope="col">Rev.3 で対応する CSF 2.0 の機能</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">準備</th>
            <td data-label="CSF 2.0">統治（Govern）、識別（Identify・全カテゴリ）、防御（Protect）</td>
          </tr>
          <tr>
            <th scope="row">検知・分析</th>
            <td data-label="CSF 2.0">検知（Detect）、識別（Identify の改善カテゴリ）</td>
          </tr>
          <tr>
            <th scope="row">封じ込め・根絶・復旧</th>
            <td data-label="CSF 2.0">対応（Respond）、復旧（Recover）、識別（Identify の改善カテゴリ）</td>
          </tr>
          <tr>
            <th scope="row">事後活動</th>
            <td data-label="CSF 2.0">識別（Identify の改善カテゴリ）</td>
          </tr>
        </tbody>
      </table>
      <p>
        変わった点は2つです。1つは、統治・識別・防御が、インシデント対応そのものではなく、それを支えるより広いリスク管理の活動として整理されたことです。もう1つは、事後の「教訓」が最後の1段階ではなく、すべての活動から継続的に改善へつなげるものになったことです。
      </p>
      <p>
        Rev.3 は、組織に最も合うライフサイクルのモデルを使えばよいとも明記しています。Rev.2 の段階モデルで手順書を作っている組織が、すぐに作り直す必要はありません。ただ、事後活動が報告書を書いて終わりになっていないか、準備や防御の側に必ず戻す仕組みがあるかは、Rev.3 の考え方で見直す価値があります。
      </p>

      <h2>段階1：準備</h2>
      <p>
        準備は、インシデント対応の成否を最も左右する段階です。次のものを事前に整えておきます。
      </p>
      <ul>
        <li>
          <strong>対応方針と手順書</strong>：対応の流れ、エスカレーションの経路、外部の連絡先（JPCERT/CC、IPA、警察のサイバー犯罪相談窓口など）を文書にしておきます。
        </li>
        <li>
          <strong>対応チーム（CSIRT）</strong>：専任のチームがなくても構いませんが、誰が対応の指揮を執るかを決めておきます。
        </li>
        <li>
          <strong>連絡手段</strong>：社内メールやチャットがインシデントで使えなくなる場合に備えて、別系統（帯域外）の連絡手段を用意します。携帯電話や、普段とは別のチャットサービスなどです。
        </li>
        <li>
          <strong>ログの保存</strong>：SIEM、EDR、ファイアウォールのログが十分な期間保存されているかを確認します。ログがなければ、後で何が起きたかを調べられません。
        </li>
        <li>
          <strong>バックアップと復元テスト</strong>：3-2-1 ルール（コピーを3つ、媒体を2種類、1つは別の場所に保管）を実践し、定期的に復元を試します。
        </li>
        <li>
          <strong>外部の協力先</strong>：セキュリティベンダー、法律事務所、フォレンジック会社の連絡先を把握しておきます。
        </li>
      </ul>
      <OperatorNote>
        <p>
          もし secutils 自体が侵害されたら、まず「何が起きたのかを確かめること」と「被害をこれ以上広げないこと」を優先すると考えています。デプロイの履歴、アクセスログ、GitHub の変更履歴を見て、いつ頃から何が起きていたのかを調べます。同時に、API キーや環境変数などの認証情報が漏れている可能性があれば、それらを無効化して再発行します。そのうえで、改ざんされたファイルや不正なコードがないかを確かめ、原因となった経路を特定してから復旧する、という流れになるはずです。
        </p>
        <p>
          この記事を書きながら考え直してみると、個人開発では「侵害されないようにする」ことはかなり意識していても、「侵害されたときにどう調べるか」の準備はまだ十分ではありません。特にログの保存や監視は後回しになりやすく、今後改善したい部分です。
        </p>
        {/* TODO(著者): ログの保存や監視について、その後に実際に改善したことがあれば、事実を1〜2文で追記する。 */}
      </OperatorNote>

      <h2>段階2：検知・分析</h2>
      <p>
        インシデントは、起きた時点で見つかるとは限りません。IBM の2025年の調査では、侵害を特定して封じ込めるまでにかかった期間は、世界平均で241日でした。
      </p>
      <h3>インシデントが見つかる経路</h3>
      <ul>
        <li>SIEM や EDR などのセキュリティ製品のアラート</li>
        <li>利用者や社員からの報告（「変なメールが届いた」「PC が重い」など）</li>
        <li>取引先や外部の研究者からの通報</li>
        <li>脅威インテリジェンスのサービスからの通知</li>
        <li>公的機関（警察、IPA、内閣官房 国家サイバー統括室など）からの連絡</li>
      </ul>
      <h3>トリアージ：深刻度を評価する</h3>
      <p>
        見つけたら、まず「本当にインシデントか、誤検知か」「深刻度はどのくらいか」を評価します（トリアージ）。深刻度の分け方は組織ごとに決めるもので、次はその一例です。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表3　深刻度の分け方の例</caption>
        <thead>
          <tr>
            <th scope="col">深刻度</th>
            <th scope="col">定義の例</th>
            <th scope="col">対応の速さ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Critical</th>
            <td data-label="定義の例">基幹システムの停止、大量の個人情報の流出、ランサムウェア感染</td>
            <td data-label="対応の速さ">すぐに（24時間365日）</td>
          </tr>
          <tr>
            <th scope="row">High</th>
            <td data-label="定義の例">重要なサーバーへの不正アクセス、拡散前のマルウェア感染</td>
            <td data-label="対応の速さ">数時間以内</td>
          </tr>
          <tr>
            <th scope="row">Medium</th>
            <td data-label="定義の例">フィッシングメールの開封、端末1台の感染</td>
            <td data-label="対応の速さ">翌営業日まで</td>
          </tr>
          <tr>
            <th scope="row">Low</th>
            <td data-label="定義の例">スパムメール、誤検知の可能性が高いアラート</td>
            <td data-label="対応の速さ">通常業務の中で</td>
          </tr>
        </tbody>
      </table>

      <h2>段階3：封じ込め</h2>
      <p>
        インシデントを確認したら、最優先は被害の拡大を止めることです。ただし「感染した端末の電源をすぐ切る」という直感的な行動は、場合によって逆効果になります。
      </p>
      <h3>封じ込めの前に：証拠を保全する</h3>
      <p>
        電源を切る前に、できる限り証拠を保全します。メモリの上にだけ存在するマルウェアや通信の記録は、電源を切ると消えてしまいます。
      </p>
      <ul>
        <li>メモリダンプの取得（Volatility、WinPmem など）</li>
        <li>ネットワーク接続とプロセスの記録（<code>netstat -an</code>、プロセスの一覧）</li>
        <li>ログのバックアップ（SIEM、イベントビューアー、syslog）</li>
        <li>可能であれば、ディスクイメージのコピー</li>
      </ul>
      <h3>封じ込めの方法</h3>
      <table className="reading-table reading-table--stack">
        <caption>表4　封じ込めの方法と注意点</caption>
        <thead>
          <tr>
            <th scope="col">方法</th>
            <th scope="col">利点</th>
            <th scope="col">注意点</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">ネットワークからの隔離（VLAN の切り替え、スイッチポートの遮断）</th>
            <td data-label="利点">電源を入れたままログを集められる。業務への影響が限られる</td>
            <td data-label="注意点">攻撃者に気づかれる前に行う</td>
          </tr>
          <tr>
            <th scope="row">端末の隔離（EDR の隔離機能）</th>
            <td data-label="利点">素早く、遠隔から実施できる</td>
            <td data-label="注意点">EDR 自体が侵害されていないことが前提</td>
          </tr>
          <tr>
            <th scope="row">アカウントの無効化、パスワードのリセット</th>
            <td data-label="利点">盗まれた認証情報の悪用を止める</td>
            <td data-label="注意点">管理者アカウントも漏れなく対処する</td>
          </tr>
          <tr>
            <th scope="row">電源を切る</th>
            <td data-label="利点">攻撃を物理的に止める</td>
            <td data-label="注意点">メモリ上の証拠が消える。ランサムウェアの暗号化処理が中断される場合がある</td>
          </tr>
        </tbody>
      </table>

      <h2>段階4：根絶</h2>
      <p>
        封じ込めの後は、攻撃者の足場を取り除きます。「マルウェアを削除したから終わり」ではなく、最初の侵入経路、居座るための仕組み、横に広がって到達したすべての端末を洗い出して対処します。
      </p>
      <ul>
        <li>
          <strong>最初の侵入経路を特定する</strong>：フィッシングメール、脆弱性、盗まれた認証情報のどれが使われたかを突き止め、同じ経路からの再侵入を防ぎます。
        </li>
        <li>
          <strong>マルウェアを取り除く</strong>：EDR やフォレンジックツールを使い、感染したすべての端末からマルウェア、バックドア、Web シェルを除去します。疑わしい端末は、OS を入れ直すほうが確実な場合が多くあります。
        </li>
        <li>
          <strong>認証情報をすべてリセットする</strong>：感染した端末でパスワードを入力したことがあるアカウントは、すべてパスワードを変更します。Active Directory の環境では、KRBTGT アカウントのリセットも検討します。
        </li>
        <li>
          <strong>脆弱性を修正する</strong>：悪用された脆弱性にパッチを当てます。パッチがまだない場合は、回避策を適用します。
        </li>
      </ul>

      <h2>段階5：復旧</h2>
      <p>
        根絶が終わったら、システムを安全な状態で本番に戻します。「元どおりに戻す」のではなく、「前より安全な状態で再開する」と考えることが大切です。
      </p>
      <ul>
        <li>きれいなバックアップから復元する（バックアップ自体が感染していないことを確かめてから）</li>
        <li>段階的に復旧する（まず監視の下で限定的に動かし、異常がなければ本番に戻す）</li>
        <li>復旧後は監視を強める（通常より詳しくログを集め、アラートのしきい値を下げる）</li>
        <li>関係者に状況を報告する（経営層、顧客、規制当局）</li>
      </ul>
      <h3>個人データが漏えいしたときの報告義務</h3>
      <p>
        個人データの漏えい等が起きた場合、日本では<strong>個人情報保護委員会への報告</strong>が義務になっています。期限は、速報が「速やかに」（ガイドライン上の目安は概ね3〜5日以内で、土日祝日も数えます）、確報が30日以内（不正の目的による行為が疑われる場合は60日以内）です。「72時間以内」は EU の GDPR の規定で、日本の個人情報保護法の期限ではありません。
      </p>
      <p>
        報告の対象は、要配慮個人情報を含む場合、財産的な被害が生じるおそれがある場合、不正の目的による行為が疑われる場合、本人の数が1,000人を超える場合の4つで、どれか1つでも当てはまれば報告が必要です。実務で重要なのは、ランサムウェア感染のような不正の目的による事案は、人数にかかわらず対象になることです。詳しくは
        <Link href="/learn/security/personal-data-breach-report">個人情報が漏えいしたときの報告義務</Link>
        にまとめています。
      </p>

      <h2>段階6：事後活動</h2>
      <p>
        復旧した後に、「なぜ起きたのか」「次はどう防ぐか」を整理します。ここを省くと、同じインシデントが繰り返されます。
      </p>
      <h3>振り返り（ポストモーテム）</h3>
      <p>
        関係者が集まり、インシデントの経過を時系列で振り返ります。誰かを責める場ではなく、起きたことを事実として整理し、手順を改善する場として進めることが大切です（ブレームレス・ポストモーテム）。
      </p>
      <ul>
        <li>検知から対応完了までの経過を時系列で整理する</li>
        <li>技術的な原因と、組織的な原因を特定する</li>
        <li>うまくいったことと、改善が必要なことを整理する</li>
        <li>再発防止策を決め、担当者と期限を設定する</li>
      </ul>

      <h2>ランサムウェアの場合に特に注意すること</h2>
      <ul>
        <li>
          <strong>身代金は払わない</strong>：払っても復号できない場合があります。支払いは攻撃者の資金源になり、次の攻撃を招きます。データを公開すると脅す二重恐喝は、払っても止まらない場合があります。
        </li>
        <li>
          <strong>バックアップがつながったままになっていないか確認する</strong>：ランサムウェアはバックアップも暗号化します。オフラインや別の場所に保管したバックアップが、唯一の復旧手段になる場合があります。
        </li>
        <li>
          <strong>暗号化の前にデータが盗まれている前提で考える</strong>：現在のランサムウェアの多くは、暗号化の前にデータを盗み出します。ファイルを復元できても、漏えいのリスクは残ります。
        </li>
        <li>
          <strong>無料の復号ツールを確認する</strong>：No More Ransom プロジェクトでは、一部のランサムウェアに対する無料の復号ツールが公開されています。
        </li>
      </ul>

      <h2>発生直後の初動チェックリスト</h2>
      <p>ここまでの内容から、発生直後に確認することを抜き出しました。手順書に貼り付けて使えるようにしています。</p>
      <Checklist>
        <li>対応の指揮を執る人を決め、別系統の連絡手段に切り替えた</li>
        <li>インシデントか誤検知かを判断し、深刻度を決めた</li>
        <li>電源を切る前に、メモリ・接続状況・ログの証拠を保全した</li>
        <li>ネットワークや EDR で隔離し、被害の拡大を止めた</li>
        <li>悪用された可能性のあるアカウントを無効化、またはパスワードをリセットした</li>
        <li>個人データが含まれるかを確認し、個人情報保護委員会への報告の要否を判断した</li>
        <li>経営層に第一報を入れ、外部の協力先（ベンダー・法律事務所など）への連絡を判断した</li>
        <li>時刻と行動を、後で報告書を書ける形で記録している</li>
      </Checklist>

      <h2>報告書のひな形</h2>
      <p>
        収束した後に作る報告書の基本的な構成です。経営層、規制当局、顧客に状況を説明するときに使います。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表5　インシデント報告書の構成</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">書く内容</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">要約</th>
            <td data-label="内容">何が起きたか、影響範囲、対応の完了状況を1〜2段落で</td>
          </tr>
          <tr>
            <th scope="row">概要</th>
            <td data-label="内容">発生日時、検知日時、対応完了日時、インシデントの種類</td>
          </tr>
          <tr>
            <th scope="row">影響範囲</th>
            <td data-label="内容">影響を受けたシステム、データ、利用者数、業務への影響</td>
          </tr>
          <tr>
            <th scope="row">経過（タイムライン）</th>
            <td data-label="内容">いつ、何が起きたかを時系列で</td>
          </tr>
          <tr>
            <th scope="row">根本原因</th>
            <td data-label="内容">技術的な原因（脆弱性、設定ミス）と、組織的な原因（手順の不備）</td>
          </tr>
          <tr>
            <th scope="row">対応した措置</th>
            <td data-label="内容">実施した封じ込め、根絶、復旧の措置</td>
          </tr>
          <tr>
            <th scope="row">再発防止策</th>
            <td data-label="内容">技術的な対策、組織的な対策、担当者と期限</td>
          </tr>
          <tr>
            <th scope="row">教訓</th>
            <td data-label="内容">よかった点、改善が必要な点</td>
          </tr>
        </tbody>
      </table>

      <h2>CSIRT をつくるときの考え方</h2>
      <p>
        規模の大きな組織では、専任の <strong>CSIRT（Computer Security Incident Response Team）</strong>を置くことが勧められます。CSIRT の主な役割は次の4つです。
      </p>
      <ul>
        <li><strong>検知・分析</strong>：SIEM や脅威インテリジェンスを使い、インシデントを早く見つける</li>
        <li><strong>対応の調整</strong>：社内の各部門や外部ベンダーとの連携を取りまとめる</li>
        <li><strong>情報共有</strong>：ISAC（情報共有・分析センター）や JPCERT/CC、IPA などと情報をやり取りする</li>
        <li><strong>教育・訓練</strong>：社員へのセキュリティ教育や、机上演習（テーブルトップ演習）を行う</li>
      </ul>
      <p>
        小さな組織では、専任のチームを持てないことも多いはずです。その場合でも、「インシデントが起きたら誰に連絡し、誰が何を担当するか」を書いたインシデント対応計画書を作っておくだけで、発生時の混乱を大きく減らせます。
      </p>

      <h2>報告義務は業種によっても変わる</h2>
      <p>
        個人情報保護法のほかにも、業種によって報告の義務があります。2025年5月23日に公布されたサイバー対処能力強化法（重要電子計算機に対する不正な行為による被害の防止に関する法律）では、基幹インフラの事業者（特別社会基盤事業者）が、特定重要電子計算機に係る特定侵害事象等の発生を認知したときに、所管の大臣と内閣総理大臣へ報告することが義務になりました（第5条）。この規定は2026年10月1日に施行されています。業種ごとの法令による報告義務もあるので、自社に当てはまるものを準備の段階で確認しておきます。
      </p>

      <h2>よくある質問</h2>
      {incidentResponseFaqs.map((faq) => (
        <section key={faq.q}>
          <h3>{faq.q}</h3>
          <p>{faq.a}</p>
        </section>
      ))}

      <h2>参考資料</h2>
      <p>2026年12月13日に、各ページが公開されていることと、本文に引いた内容を確認しました。</p>
      <Sources
        items={[
          {
            title:
              "SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile",
            publisher: "NIST",
            url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
            note: "2025年4月公開、Rev.2 を置き換え",
          },
          {
            title: "漏えい等の対応とお役立ち資料",
            publisher: "個人情報保護委員会",
            url: "https://www.ppc.go.jp/personalinfo/legal/leakAction/",
            note: "報告の対象と期限",
          },
          {
            title: "重要電子計算機に対する不正な行為による被害の防止に関する法律",
            publisher: "e-Gov 法令検索",
            url: "https://laws.e-gov.go.jp/law/507AC0000000042",
            note: "第5条（特定侵害事象等の報告）、施行の履歴",
          },
          {
            title:
              "IBM Report: 13% Of Organizations Reported Breaches Of AI Models Or Applications, 97% Of Which Reported Lacking Proper AI Access Controls",
            publisher: "IBM Newsroom（2025年7月30日）",
            url: "https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls",
            note: "侵害の特定と封じ込めにかかった平均日数",
          },
          {
            title: "インシデント対応依頼",
            publisher: "JPCERT/CC",
            url: "https://www.jpcert.or.jp/form/",
          },
          {
            title: "No More Ransom",
            publisher: "No More Ransom プロジェクト",
            url: "https://www.nomoreransom.org/ja/index.html",
          },
        ]}
      />
    </ReadingLayout>
  );
}
