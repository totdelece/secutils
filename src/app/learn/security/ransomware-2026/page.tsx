import Link from "next/link";
import {
  ArticleFaq,
  Checklist,
  Code,
  KeyPoints,
  OperatorNote,
  ReadingLayout,
  Sources,
  Verified,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";

/* =======================================================================
   ランサムウェア（2026-12-26 作り直し）
   ・統計: 警察庁「令和7年におけるサイバー空間をめぐる脅威の情勢等について」の統計データ（xlsx）と
     令和8年版警察白書の該当項（いずれも原文で確認）。割合は件数から自分で計算した値を含む。
   ・実測: 手元の Windows 11 Home で、脆弱ドライバのブロックリスト・メモリ整合性・改ざん防止の状態を
     読み取り専用のコマンドで確認（設定は変更していない）。
   ・旧版の誤り/削除: 出典を示せない数値（「インシデントの約35%が暗号化なし」「11倍」「IAB収益1,400万ドル」
     「Qilin 104件」等）と、裏取りできない個別事例（Fog / Nitrogen / Kyber / The Gentlemen）を削除。
     国内の警察統計では二重恐喝が88.9%、ノーウェアランサムは17件で、「暗号化しない恐喝が主流」とは言えない。
     FAQ の「オフラインバックアップがあれば復旧できる」→ 統計では復元できたのは2割、に訂正。
   ======================================================================= */

const article = getArticle("security", "ransomware-2026")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={["incident-response-guide", "vpn-basics", "outsourcing-data-breach", "personal-data-breach-report"]}
      lede={
        <p>
          ランサムウェアの記事は海外ベンダーの調査を引いたものが多いのですが、日本の企業が実際にどこから入られ、どう困ったのかは、警察庁が毎年まとめている統計で追えます。この記事では令和7年（2025年）の統計を読み解き、侵入の入口、バックアップが効かなかった理由、ログが残っていなかった理由を数字で確認します。そのうえで、手元の Windows で確かめられる防御設定を点検した結果を載せます。
        </p>
      }
    >
      <KeyPoints>
        <li>
          2025年に警察庁へ報告されたランサムウェア被害は226件でした。侵入経路が分かった92件のうち、VPN 機器が61件（66.3%）、リモートデスクトップが19件（20.7%）で、不審なメールはわずか2件です。
        </li>
        <li>
          バックアップを取っていた組織は多いのに、復元できたのは99件中20件だけでした。復元できなかった理由の最多は「バックアップも暗号化された」です。
        </li>
        <li>
          対価を要求された153件のうち136件（88.9%）が、データを盗んだうえで「公開する」と脅す二重恐喝でした。バックアップだけでは、この脅しは止められません。
        </li>
      </KeyPoints>

      <h2>ランサムウェアとは</h2>
      <p>
        <strong>ランサムウェア</strong>は、組織のネットワークに侵入してファイルを暗号化し、元に戻す対価（身代金）を要求する攻撃です。いまは暗号化の前にデータを盗み出しておき、「払わなければ公開する」と二重に脅す<strong>二重恐喝（ダブルエクストーション）</strong>が中心です。暗号化をせず、盗んだデータだけで脅す手口もあり、警察庁はこれを<strong>ノーウェアランサム</strong>と呼んでいます。
      </p>
      <p>
        攻撃は分業で行われます。ランサムウェア本体や脅迫用のリークサイトを用意する運営者が、実行役に「サービス」として貸し出す形を <strong>RaaS（Ransomware as a Service）</strong>と呼びます。実行役は、盗まれた VPN の認証情報などを売る<strong>初期アクセスブローカー</strong>から入口を買うこともあります。侵入から暗号化までを1人でこなす必要がないため、攻撃の数が減りにくい構造です。
      </p>

      <h2>数字で見る国内の被害（2025年）</h2>
      <table className="reading-table">
        <caption>表1 ランサムウェア被害の報告件数（警察庁）</caption>
        <thead>
          <tr>
            <th scope="col">年</th>
            <th scope="col">ランサムウェア</th>
            <th scope="col">ノーウェアランサム</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">2021年</th>
            <td data-label="ランサムウェア">146件</td>
            <td data-label="ノーウェアランサム">（統計なし）</td>
          </tr>
          <tr>
            <th scope="row">2022年</th>
            <td data-label="ランサムウェア">230件</td>
            <td data-label="ノーウェアランサム">（統計なし）</td>
          </tr>
          <tr>
            <th scope="row">2023年</th>
            <td data-label="ランサムウェア">197件</td>
            <td data-label="ノーウェアランサム">30件</td>
          </tr>
          <tr>
            <th scope="row">2024年</th>
            <td data-label="ランサムウェア">222件</td>
            <td data-label="ノーウェアランサム">22件</td>
          </tr>
          <tr>
            <th scope="row">2025年</th>
            <td data-label="ランサムウェア">226件</td>
            <td data-label="ノーウェアランサム">17件</td>
          </tr>
        </tbody>
      </table>
      <p>
        件数は年200件前後で高止まりしています。2025年の226件の内訳は、大企業64件、中小企業143件、団体等19件で、中小企業が6割を超えます。業種別では製造業が91件と最多でした。
      </p>
      <p>
        海外のベンダーの報告では「暗号化をしない恐喝が増えている」という指摘も見かけますが、国内の警察統計を見る限り、主流はいまも<strong>暗号化と窃取を組み合わせた二重恐喝</strong>です。対価の要求が確認された153件のうち136件が二重恐喝で、ノーウェアランサムは17件でした。数え方や対象が違うので、海外の割合をそのまま国内に当てはめないほうが安全です。
      </p>
      <p>
        ランサムウェアの種類が分かった攻撃では、Qilin が32件（21.5%）で最多、続いて LockBit 19件、Akira 17件、Lynx と RansomHub が各8件でした。前年（2024年）は LockBit が最多だったので、首位が入れ替わっています。
      </p>

      <h2>入口はメールではなく VPN 機器</h2>
      <table className="reading-table">
        <caption>表2 感染経路（被害企業へのアンケート、有効回答92件）</caption>
        <thead>
          <tr>
            <th scope="col">経路</th>
            <th scope="col">件数</th>
            <th scope="col">割合</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">VPN 機器</th>
            <td data-label="件数">61件</td>
            <td data-label="割合">66.3%</td>
          </tr>
          <tr>
            <th scope="row">リモートデスクトップ</th>
            <td data-label="件数">19件</td>
            <td data-label="割合">20.7%</td>
          </tr>
          <tr>
            <th scope="row">不審メールやその添付ファイル</th>
            <td data-label="件数">2件</td>
            <td data-label="割合">2.2%</td>
          </tr>
          <tr>
            <th scope="row">その他</th>
            <td data-label="件数">10件</td>
            <td data-label="割合">10.9%</td>
          </tr>
        </tbody>
      </table>
      <p>
        「怪しいメールを開いて感染する」というイメージとは違い、入口の9割近くは<strong>外から接続できるようにしてあるリモートアクセスの仕組み</strong>でした。警察白書は、テレワークに使う機器の脆弱性や、強度の弱いパスワードなどの認証情報を使って侵入したと考えられるものが大半だと分析しています。
      </p>
      <p>
        パッチの状況も数字に出ています。侵入経路とされる機器について回答があった71件のうち、最新のセキュリティパッチを適用していなかったのは40件（56.3%）でした。逆に言えば、<strong>パッチを当てていても31件は入られています</strong>。パッチは必要ですが、それだけでは足りません。パスワードだけで VPN に入れる設定、退職者や業者の使わなくなったアカウントが残っている状態も、同じくらい危険です。
      </p>
      <p>
        VPN の仕組み自体は<Link href="/learn/network/vpn-basics">VPN の基本</Link>で解説しています。
      </p>

      <h2>バックアップは「取っていた」のに戻せない</h2>
      <table className="reading-table">
        <caption>表3 バックアップの状況（警察庁の統計から）</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">結果</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">バックアップを取得していた</th>
            <td data-label="結果">116件中105件（90.5%）</td>
          </tr>
          <tr>
            <th scope="row">バックアップから復元できた</th>
            <td data-label="結果">99件中20件（20.2%）</td>
          </tr>
          <tr>
            <th scope="row">復元できなかった理由：バックアップも暗号化された</th>
            <td data-label="結果">48件</td>
          </tr>
          <tr>
            <th scope="row">復元できなかった理由：運用の不備</th>
            <td data-label="結果">19件</td>
          </tr>
          <tr>
            <th scope="row">復元できなかった理由：その他</th>
            <td data-label="結果">5件</td>
          </tr>
        </tbody>
      </table>
      <p>
        この記事でいちばん伝えたいのが表3です。9割の組織がバックアップを取っていたのに、それで元に戻せたのは2割でした。理由の最多は「バックアップも暗号化された」です。社内のネットワークから書き込めるファイルサーバーや NAS にバックアップを置いていると、侵入者は管理者の権限を奪った時点でそこにも手が届きます。
      </p>
      <p>
        「運用の不備」も19件あります。バックアップの取得が止まっていた、必要なデータが対象に入っていなかった、戻し方を誰も知らなかった、といった状態です。<strong>戻せるかどうかは、実際に戻してみるまで分かりません</strong>。米国の CISA も、重要なデータのバックアップはオフラインで暗号化して保管し、障害を想定して定期的に復元できるか試すよう勧めています。
      </p>
      <p>
        復旧にかかった時間と費用も重い数字です。回答のあった107件のうち25件はまだ復旧中で、2か月以上かかったものが7件ありました。調査と復旧の費用は、回答のあった89件のうち46件（51.7%）が1,000万円以上でした。
      </p>

      <h2>ログが残っていないと、何が起きたか分からない</h2>
      <p>
        被害の後で「どこから入られ、何を持ち出されたか」を調べるにはログが必要です。ところが、ログがすべて残っていたのは102件中25件だけでした。ログが使えなかった原因は、犯人による削除が20件、暗号化が20件、<strong>保存期間が過ぎて消えていた</strong>のが18件です。
      </p>
      <p>
        侵入から暗号化までに時間がかかる攻撃では、侵入した日のログが、気づいたときには保存期間を過ぎて消えています。VPN 機器やサーバーのログは、攻撃者の手が届かない別の場所に送って、長めの期間残しておく必要があります。何を持ち出されたか分からなければ、個人情報の漏えいの報告や本人への通知の範囲も決められません（<Link href="/learn/security/personal-data-breach-report">個人情報漏えいの報告義務</Link>を参照）。
      </p>
      <p>
        ウイルス対策ソフトも、それだけでは頼れません。導入していた組織は119件中105件ありましたが、ウイルスや異常を検出できたのは回答のあった89件中25件でした。
      </p>

      <h2>暗号化の前に防御を止める手口（BYOVD）</h2>
      <p>
        侵入者は、暗号化を始める前にウイルス対策ソフトや EDR を止めようとします。よく使われるのが <strong>BYOVD（Bring Your Own Vulnerable Driver）</strong>という手口です。正規の署名がついているものの脆弱性のあるドライバを持ち込んで読み込ませ、Windows の中心部（カーネル）の権限でセキュリティ製品を止めます。
      </p>
      <p>
        Windows には、これを防ぐ仕組みが3つあります。Microsoft が既知の脆弱なドライバをまとめた<strong>脆弱なドライバーのブロックリスト</strong>、カーネルで動くコードの改ざんを防ぐ<strong>メモリ整合性（HVCI）</strong>、Defender の設定を勝手に変えさせない<strong>改ざん防止</strong>です。Microsoft の説明では、ブロックリストは Windows 11 の 2022 Update 以降、すべての端末で既定で有効になっています。また、メモリ整合性が有効なときにもブロックリストが適用されます。Microsoft は、メモリ整合性を有効にするよう勧めています。
      </p>
      <p>手元の PC で、この3つが実際にどうなっているかを、設定を変えない読み取り専用のコマンドで確かめました。</p>
      <Code label="PowerShell（管理者権限は不要。読み取りだけ）" tone="good">
        {`# 脆弱なドライバーのブロックリスト（1 = 有効）
Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config' |
  Select-Object VulnerableDriverBlocklistEnable

# メモリ整合性（HVCI）の設定（1 = 有効）
Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity' |
  Select-Object Enabled

# 実際に動いているセキュリティ機能（2 が含まれればメモリ整合性が動作中）
(Get-CimInstance -Namespace root\\Microsoft\\Windows\\DeviceGuard -ClassName Win32_DeviceGuard).SecurityServicesRunning

# Defender の改ざん防止
(Get-MpComputerStatus).IsTamperProtected`}
      </Code>
      <table className="reading-table">
        <caption>表4 手元の PC での確認結果</caption>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">結果</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">脆弱なドライバーのブロックリスト</th>
            <td data-label="結果">有効（VulnerableDriverBlocklistEnable = 1）</td>
          </tr>
          <tr>
            <th scope="row">メモリ整合性（HVCI）</th>
            <td data-label="結果">無効（Enabled = 0、動作中の機能なし）</td>
          </tr>
          <tr>
            <th scope="row">Defender の改ざん防止</th>
            <td data-label="結果">有効（IsTamperProtected = True）</td>
          </tr>
        </tbody>
      </table>
      <Verified when="2026年12月26日" env="Windows 11 Home（ビルド 26300）、Microsoft Defender">
        <p>
          ブロックリストと改ざん防止は既定どおり有効でしたが、メモリ整合性は無効のままでした。Microsoft が「多くの新しい Windows 11 端末で既定で有効」と説明している機能でも、手元の PC では有効になっていませんでした。既定の状態を当てにせず、1台ずつ確かめる必要があると分かります。メモリ整合性は「Windows セキュリティ」の「デバイス セキュリティ」→「コア分離」から有効にできますが、古いドライバと相性が悪い場合があるので、会社の端末では検証してから広げてください。
        </p>
      </Verified>

      <h2>どこで止めるか：攻撃の流れと防御</h2>
      <p>
        ランサムウェアの暗号化は、攻撃の最後の段階です。その手前の各段階で止めるほど、被害は小さくなります。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表5 攻撃の段階と、統計から見た優先度の高い防御</caption>
        <thead>
          <tr>
            <th scope="col">段階</th>
            <th scope="col">攻撃者がすること</th>
            <th scope="col">防御</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">侵入</th>
            <td data-label="攻撃者がすること">VPN 機器・リモートデスクトップの脆弱性や、盗んだ・推測したパスワードで入る</td>
            <td data-label="防御">
              VPN 機器のパッチを最優先で当てる。VPN に多要素認証を必須にする。使っていないアカウントを消す。リモートデスクトップをインターネットに直接公開しない
            </td>
          </tr>
          <tr>
            <th scope="row">権限の奪取と横展開</th>
            <td data-label="攻撃者がすること">管理者の権限を奪い、正規の管理ツールで社内に広がる</td>
            <td data-label="防御">管理者アカウントを日常業務で使わない。ネットワークを分ける</td>
          </tr>
          <tr>
            <th scope="row">防御の無効化</th>
            <td data-label="攻撃者がすること">BYOVD などで EDR やウイルス対策ソフトを止める。ログを消す</td>
            <td data-label="防御">
              ブロックリスト・メモリ整合性・改ざん防止を有効にする。ログを別の場所に送って長めに残す
            </td>
          </tr>
          <tr>
            <th scope="row">持ち出し</th>
            <td data-label="攻撃者がすること">大量のデータを外部へ送る</td>
            <td data-label="防御">外部への大量の通信を監視する</td>
          </tr>
          <tr>
            <th scope="row">暗号化と脅迫</th>
            <td data-label="攻撃者がすること">ファイルとバックアップを暗号化し、公開すると脅す</td>
            <td data-label="防御">
              社内ネットワークから書き換えられない場所にバックアップを置き、復元を試しておく
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        被害が出たあとの動き方は<Link href="/learn/security/incident-response-guide">インシデント対応の手順</Link>に、委託先から漏れた場合の考え方は<Link href="/learn/security/outsourcing-data-breach">委託先からの情報漏えい</Link>にまとめています。国内で実際に起きた事案は<Link href="/learn/security/japan-security-incidents">国内の主なセキュリティ事故</Link>で一覧にしています。
      </p>

      <OperatorNote>
        <p>
          自分自身がランサムウェアの被害に遭った経験はありませんが、バックアップについては個人開発をする中でかなり意識するようになりました。以前は、GitHub にコードがあるので「基本的には大丈夫だろう」と考えていた部分もありました。
        </p>
        <p>
          ただ、ランサムウェアについて調べると、PC 上のファイルを暗号化するだけでなく、バックアップまで狙われるケースがあることを知りました。それからは、バックアップは「同じ PC の別フォルダにコピーしておけばいい」ものではなく、元のデータと同時に被害を受けない場所と方法で持つことが大事だと考えるようになりました。個人開発でも、GitHub などのリモートリポジトリにコードを置くことや、重要なデータを一か所だけに保存しないことを意識しています。
        </p>
      </OperatorNote>

      <h2>チェックリスト</h2>
      <Checklist>
        <li>VPN 機器・リモートアクセス機器のパッチを、公開から間を置かずに当てている</li>
        <li>VPN の接続に多要素認証を必須にし、パスワードだけでは入れない</li>
        <li>退職者・業者・テスト用など、使っていない VPN アカウントが残っていない</li>
        <li>リモートデスクトップをインターネットに直接公開していない</li>
        <li>バックアップの少なくとも1つは、社内ネットワークから書き換えられない場所（オフライン、書き換え不可の保存先）にある</li>
        <li>バックアップからの復元を、実際に試したことがある</li>
        <li>VPN 機器やサーバーのログを別の場所に送り、侵入に気づくまでの期間より長く残している</li>
        <li>端末で、脆弱なドライバーのブロックリスト・メモリ整合性・改ざん防止の状態を確認している</li>
        <li>サイバー攻撃を想定した業務継続計画があり、身代金を払うかどうかの方針を事前に決めている</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>2026年12月26日に、各ページが公開されていることと、本文に引いた内容を確認しました。</p>
      <Sources
        items={[
          {
            title: "令和7年におけるサイバー空間をめぐる脅威の情勢等について（本文・統計データ）",
            publisher: "警察庁",
            url: "https://www.npa.go.jp/publications/statistics/cybersecurity/index.html",
            note: "被害件数、感染経路、バックアップ、ログ、復旧期間と費用、ランサムウェアの種別（統計データの xlsx）",
          },
          {
            title: "令和8年版 警察白書 第3章 第1節 第4項 ランサムウェアの情勢",
            publisher: "警察庁",
            url: "https://www.npa.go.jp/hakusyo/r08/honbun/html/cc3314000.html",
            note: "二重恐喝136件（88.9%）、VPN機器66.3%、ノーウェアランサム17件",
          },
          {
            title: "Microsoft recommended driver block rules",
            publisher: "Microsoft Learn",
            url: "https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/microsoft-recommended-driver-block-rules",
            note: "ブロックリストは Windows 11 2022 Update 以降で既定で有効、メモリ整合性の推奨",
          },
          {
            title: "#StopRansomware Guide",
            publisher: "CISA",
            url: "https://www.cisa.gov/stopransomware/ransomware-guide",
            note: "オフラインで暗号化したバックアップと、定期的な復元テスト",
          },
        ]}
      />
    </ReadingLayout>
  );
}
