import { ArticleLayout } from "../../_components/ArticleLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "device-code-phishing")!;

export default function Page() {
  return (
    <ArticleLayout article={article}>
      <p>
        <strong>デバイスコードフィッシング</strong>は、<strong>正規のMicrosoftログイン画面</strong>を使うフィッシングです。偽サイトもAitMプロキシも要りません。被害者は本物の <code>microsoft.com/devicelogin</code> でログインし、<strong>自分の手でMFAを完了させる</strong>——にもかかわらず、発行されたトークンは攻撃者の手に渡ります。多要素認証は、この攻撃に対してほとんど無力です。
      </p>
      <p>
        Microsoft が <strong>Storm-2372</strong> と名付けたロシア系の攻撃グループは、この手口で政府・NGO・各種業界を狙ってきました。2026年初頭にかけて攻撃は<strong>37倍に急増</strong>し、PhaaS（Phishing-as-a-Service）プラットフォーム <strong>EvilTokens</strong> の登場で「誰でも使える攻撃」へと商品化。<strong>5か国340以上のMicrosoft 365組織</strong>が標的になったと報告されています。本記事は、なぜMFAが効かないのか、その仕組みと対策を整理します。
      </p>

      <h2>そもそもデバイスコードフローとは</h2>
      <p>
        デバイスコードフロー（OAuth 2.0 Device Authorization Grant, RFC 8628）は、<strong>キーボードのない・入力しづらい機器</strong>のための正規の認証方式です。スマートTV、CLIツール、IoT機器などが対象で、流れはこうです。
      </p>
      <ol>
        <li>機器が認証サーバに要求し、<strong>短いコード（例: ABCD-EFGH）と認証用URL</strong>を受け取る。</li>
        <li>利用者は<strong>別の端末（スマホやPC）でそのURLを開き、コードを入力</strong>してログイン・MFAを済ませる。</li>
        <li>その間、機器はサーバを<strong>ポーリング</strong>し続け、認証が完了すると<strong>アクセストークンとリフレッシュトークン</strong>を受け取る。</li>
      </ol>
      <p>
        仕組み自体は{" "}
        <a href="/learn/security/oauth-oidc">OAuth / OpenID Connect</a>{" "}
        の正規仕様です。問題は、<strong>「コードを入力する人」と「トークンを受け取る機器」が別物でよい</strong>という設計を、攻撃者が悪用できる点にあります。
      </p>

      <h2>攻撃の仕組み：なぜMFAが効かないのか</h2>
      <p>攻撃者は、この正規フローに<strong>自分が「機器」として割り込みます</strong>。</p>
      <ol>
        <li><strong>攻撃者</strong>が、標的のテナント向けにデバイスコードフローを開始し、<strong>有効なコードを取得</strong>する（コードの寿命は通常15分程度）。</li>
        <li>そのコードを、<strong>フィッシングのエサ</strong>として被害者に送る。「Teams会議に参加するにはこのコードを入力してください」「共有ファイルを開くには認証が必要です」など、ITサポートや同僚を装う。</li>
        <li><strong>被害者は本物のMicrosoftのURL</strong>を開き、コードを入力し、<strong>自分でID・パスワード・MFAを完了</strong>する。画面は正規なので違和感がない。</li>
        <li>認証が成立した瞬間、<strong>ポーリングしていた攻撃者のもとにアクセストークンとリフレッシュトークンが届く</strong>。攻撃者は本人として侵入する。</li>
      </ol>
      <p>
        ここが核心です。<strong>MFAのチャレンジは、攻撃者の代わりに被害者本人がクリアしている</strong>——だからOTPもSMSも、多くの場合 Passkey すら障害になりません。さらに、得られた<strong>リフレッシュトークンはパスワードをリセットしても生き残る</strong>ため、対応が後手に回りやすいのも厄介な点です。
      </p>

      <h2>図解案：正規フローと攻撃の違い</h2>
      <pre>
        <code>{`【正規】
  自分の機器 →コード発行→ 自分がURLでコード入力＋MFA → 自分の機器にトークン

【攻撃（デバイスコードフィッシング）】
  攻撃者の端末 →コード発行→ ┐
                            │ コードをフィッシングで送付
                            ▼
        被害者が本物のMS画面でコード入力＋MFA（本人が完了）
                            │ 認証成立
                            ▼
        ★攻撃者の端末にトークンが届く（IDもPWもMFAも本人が通した）

要点：偽サイト不要。本物の認証画面のまま、トークンの“受け取り先”だけが攻撃者`}</code>
      </pre>

      <h2>Storm-2372 の進化：デバイス登録から PRT へ</h2>
      <p>
        Storm-2372 は単なるトークン窃取に留まりませんでした。<strong>Microsoft Authentication Broker のクライアントID</strong>を悪用してリフレッシュトークンを取得し、<strong>攻撃者が管理するデバイスを Entra ID に登録</strong>。これにより <strong>Primary Refresh Token（PRT）</strong> を得て、組織リソースへの<strong>深く永続的なアクセス</strong>を確立しました。
      </p>
      <p>
        2026年4月には Microsoft が<strong>AIを使って自動化・大規模化されたデバイスコードフィッシング</strong>キャンペーンを報告しています。文面生成からコード配布、トークン回収までが自動化され、攻撃の規模とスピードが一段上がりました。前述の <strong>EvilTokens</strong> のようなPhaaSが、この敷居をさらに下げています。
      </p>

      <h2>対策</h2>
      <h3>1. デバイスコードフローを「止める」（最優先）</h3>
      <p>
        最も効くのは、<strong>使っていないなら、そもそもフローを無効化する</strong>ことです。Microsoft のドキュメントは端的に<strong>「可能な限りデバイスコードフローをブロックすることを推奨します」</strong>としています。
      </p>
      <p>
        手段は<strong>条件付きアクセス（Conditional Access）の「認証フロー（Authentication Flows）」条件</strong>です。条件で <code>Configure</code> を <code>Yes</code> にし、<strong>Device code flow</strong> を選んでブロックするポリシーを作ります。いきなり本適用せず、まず<strong>レポート専用モード</strong>で正規利用を洗い出してください。スマートTVやCLIなど正規の用途がある場合は、特定ユーザー・信頼できる場所に限定して許可します。
      </p>
      <p>
        <strong>⚠️ 落とし穴：デバイス登録サービスの除外。</strong>すべてのリソースを対象にするポリシーでは、デバイス登録がデバイスコードフローを使う場合に備えて、<strong>クライアントID <code>01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9</code>（Device Registration Service）を除外</strong>する必要があります（2024年9月初頭から適用）。ここを忘れると、正規のデバイス登録まで止まります。
      </p>

      <h3>🆕 Microsoft 管理ポリシーによる自動ブロック</h3>
      <p>
        自分で設定しなくても、<strong>Microsoft 側から入ってくる</strong>ようになりました。条件付きアクセスの<strong>Microsoft 管理ポリシー（Microsoft-managed policies）</strong>に<strong>「Block device code flow」</strong>が用意されています。Microsoft の説明はこうです。
      </p>
      <blockquote>
        <p>
          デバイスコードフローが顧客に使われることはまれですが、<strong>攻撃者には頻繁に使われています</strong>
        </p>
      </blockquote>
      <p>
        挙動を正確に押さえておいてください。
      </p>
      <ul>
        <li>ポリシーはテナントに<strong>レポート専用（Report-only）の状態で自動作成</strong>される</li>
        <li>
          <strong>レポート専用のまま放置すると、導入から30日以上経過した後に Microsoft が有効化します</strong>
        </li>
        <li>有効化の<strong>2週間前</strong>にメールとメッセージセンターで通知される</li>
        <li>不要なら、ポリシーを <strong>Off</strong> にすればオプトアウトできる</li>
      </ul>
      <p>
        <strong>つまり「何もしない」が「ブロックされる」に変わります。</strong>正規にデバイスコードフローを使っている環境（スマートTV、会議室端末、一部のCLI）がある場合、<strong>通知を見逃すと業務が止まります</strong>。レポート専用の段階で利用実態を確認しておいてください。
      </p>
      <p>
        ※ このポリシーがいつテナントに配布されるかは、ライセンスや機能の適格性によって異なります。自分のテナントの状況は、条件付きアクセスのポリシー一覧とメッセージセンターで確認してください。
      </p>
      <h3>2. 利用実態を棚卸しする（ブロック前にやること）</h3>
      <p>
        <strong>Entra ID のサインインログ</strong>を<strong>認証プロトコル（Authentication Protocol）</strong>フィルターで絞り込み、<strong>Device code</strong> の利用があるかを確認します。正規利用がほぼ無いはずの環境なら、<strong>出現すること自体が異常シグナル</strong>です。
      </p>
      <p>
        ※ 画面上のラベルはドキュメントによって「Device code」「Device code flow」と表記が揺れています。ポータルで実際の選択肢名を確認してください。
      </p>
      <p>
        <strong>⚠️ 遡れる期間は思ったより短いです。</strong>サインインログの既定の保持期間はライセンスで決まります。
      </p>
      <table>
        <thead>
          <tr><th>ライセンス</th><th>サインイン／監査ログの保持</th></tr>
        </thead>
        <tbody>
          <tr><td>Entra ID Free</td><td><strong>7日</strong></td></tr>
          <tr><td>Entra ID P1</td><td>30日</td></tr>
          <tr><td>Entra ID P2</td><td>30日</td></tr>
        </tbody>
      </table>
      <p>
        <strong>最長でも30日</strong>です。しかも保持期間の変更は遡って適用されません。それ以上を見たい場合は、<strong>Azure Monitor でストレージアカウントへ転送</strong>しておく必要があります。<strong>インシデントが起きてから「ログを長く取っておけばよかった」では間に合いません。</strong>
      </p>
      <p>
        もう1つ、調査でハマる点があります。<strong>デバイスコードフローで開始されたセッションは、その後のトークン更新時に現在のサインインの認証プロトコルとして現れないことがあります。</strong>Microsoft のドキュメントは、この場合に <strong>Original transfer method（元の転送方法）</strong>を見るよう案内しています。<strong>「いまのサインインが Device code ではない」ことを、デバイスコード由来でない根拠にしないでください。</strong>
      </p>

      <h3>3. 侵害を疑うシグナル</h3>
      <ul>
        <li>
          <strong>デバイスコード認証の直後48時間以内の新規デバイス登録。</strong>攻撃者はトークンを得たあと、永続化のために自分の端末をテナントに登録します。<code>Dsreg/10.0</code> や <code>DeviceRegistrationClient</code> といった User-Agent は自動登録ツールの痕跡です
        </li>
        <li>
          <strong>非対話型サインインに見慣れない特性が付いている。</strong>Entra ID Protection の <strong>Unfamiliar sign-in properties</strong> は、非対話型サインインで検出された場合に<strong>トークン再生攻撃のリスクがあるためより厳しく精査する価値がある</strong>と公式に説明されています
        </li>
        <li>
          <strong>Anomalous token（異常トークン）</strong>検知。トークンの異常な有効期間や、見慣れない場所から再生されたトークンを示します。ただし公式が<strong>「他の検知よりノイズが多くなるよう調整されており、低・中リスクでは誤検知の可能性が通常より高い」</strong>と明記しているため、単独では判断材料にしないでください
        </li>
        <li>
          <strong>Defender for Office 365</strong> の配信前ブロックで、デバイスコードを送りつけるフィッシングメール自体を止める
        </li>
      </ul>
      <p>
        <strong>⚠️ 注意：デバイスコード認証に特化したリスク検知は、Entra ID Protection には用意されていません。</strong>（2026年11月時点の公式リスク検知一覧で確認）。上に挙げたのは汎用のトークン系検知を転用するものです。<strong>「専用アラートが出ていないから安全」とは判断できません。</strong>サインインログの棚卸しを主、リスク検知を従と考えてください。
      </p>
      <p>
        トークン再生の見分け方そのものは{" "}
        <a href="/learn/security/infostealer-session-hijacking">インフォスティーラーとセッションCookie窃取</a>{" "}
        に詳しくまとめています。
      </p>
      <h3>4. 侵害時の封じ込め</h3>
      <ul>
        <li>パスワードリセットだけでは不十分。<strong>リフレッシュトークンを失効（revoke sign-in sessions）</strong>させ、生きているトークンを無効化する（{" "}
          <a href="/learn/security/infostealer-session-hijacking">トークン窃取への対応</a>{" "}
          と同じ考え方）。
        </li>
        <li>不審に登録されたデバイスを Entra ID から<strong>削除</strong>し、PRTを失効させる。</li>
        <li><strong>継続的アクセス評価（CAE）</strong>やトークン保護で、失効が即時に効くようにする。</li>
      </ul>
      <h3>5. 利用者教育</h3>
      <p>
        合言葉はシンプルです——<strong>「人から送られてきたコードを認証画面に入力しない」</strong>。正規のデバイスコードは、<strong>自分が、自分の機器で開始したとき</strong>にだけ入力するものです。メールやチャットで「このコードを入れて」と促されたら、それは攻撃を疑うべきサインです。
      </p>

      <h2>実体験：デバイスコードフローを実際に使ったことがあります</h2>
      <p>
        デバイスコードフロー自体は、CLI ツールやスマート TV などで実際に使ったことがあります。ブラウザでログインして、その後に表示されたコードを入力すると端末側でもログインが完了するという仕組みで、パスワードを直接入力しなくても認証できるので、最初はかなり便利だと感じました。
      </p>
      <p>
        ただ、デバイスコードフィッシングについて調べてからは、この仕組みを悪用して、攻撃者が用意したコードをユーザーに入力させることで、攻撃者側のデバイスをユーザーのアカウントに認証させる手法があることを知りました。そのため、最近は「コードを入力してください」と表示されたときも、単純に指示に従うのではなく、<strong>どのサービスの認証なのか、どこから要求されているコードなのか</strong>を確認するようになりました。便利な認証方式でも、ユーザーが「表示されたコードを入力すればいい」とだけ理解してしまうと、フィッシングに利用される可能性があるというのが印象に残っています。
      </p>

      <h2>まとめ</h2>
      <p>
        デバイスコードフィッシングは、<strong>正規の認証フローと本物のログイン画面を使う</strong>ため、偽サイトを見破る訓練やMFAだけでは防げません。被害者本人がMFAを通してしまう以上、守りの主役は<strong>「条件付きアクセスでフローを止める」「異常なデバイスコード認証と新規デバイス登録を検知する」「侵害時はトークンとデバイスごと失効させる」</strong>という設定・運用側にあります。
      </p>
      <p>
        この攻撃は{" "}
        <a href="/learn/security/quishing">Quishing</a>{" "}
        や{" "}
        <a href="/learn/security/infostealer-session-hijacking">インフォスティーラー</a>{" "}
        と同じく、最終ゴールは<strong>「認証済みトークンの奪取＝MFA回避」</strong>です。フローの土台は{" "}
        <a href="/learn/security/oauth-oidc">OAuth / OIDC</a>、認証方式の比較は{" "}
        <a href="/learn/security/mfa-totp-fido2">MFA・FIDO2・Passkeyの違い</a>{" "}
        も合わせてご覧ください。
      </p>
      <h2>参考にした一次情報</h2>
      <ul>
        <li>
          <strong>Microsoft Entra「条件付きアクセスポリシーの条件としての認証フロー」</strong> ── 条件名が <strong>Authentication Flows</strong> であること、<strong>「可能な限りデバイスコードフローをブロックすることを推奨します」</strong>という記述、サインインログの <strong>Authentication Protocol</strong> フィルターにおける <strong>Device code</strong> の選択肢、そして<strong>デバイス登録サービス（クライアントID <code>01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9</code>）の除外</strong>が2024年9月初頭から必要になった件
        </li>
        <li>
          <strong>Microsoft Entra「Microsoft 管理ポリシー」</strong> ── <strong>「Block device code flow」</strong>の存在と、<strong>「デバイスコードフローが顧客に使われることはまれですが、攻撃者には頻繁に使われています」</strong>という説明。ポリシーが<strong>レポート専用で自動作成</strong>され、<strong>レポート専用のまま30日以上経過した後に Microsoft が有効化</strong>すること、2週間前の通知、<strong>Off</strong> によるオプトアウト
        </li>
        <li>
          <strong>Microsoft Entra「レポートのデータ保持期間」</strong> ── サインイン／監査ログの保持が <strong>Free 7日・P1 30日・P2 30日</strong>であること、保持期間の変更が遡って適用されないこと、長期保存には Azure Monitor 経由でストレージアカウントへ転送する必要があること
        </li>
        <li>
          <strong>Microsoft Entra Teams 向けデバイスコードフロー ポリシーガイド</strong> ── 設定手順（<code>Conditions &gt; Authentication Flows</code> で <code>Configure</code> を <code>Yes</code>）、レポート専用での利用棚卸し、<strong>デバイスコードフローで開始されたセッションが、その後の更新時に現在の認証プロトコルとして現れない場合に <code>Original transfer method</code> を見る</strong>という注意
        </li>
        <li>
          <strong>Microsoft Entra ID Protection「リスク検出」</strong>（2026年11月時点） ── <strong>デバイスコード認証に特化したリスク検知は存在しない</strong>ことを一覧で確認。転用できる汎用検知として <strong>Anomalous token</strong>（ただし公式が「他の検知よりノイズが多くなるよう調整されており、低・中リスクでは誤検知の可能性が通常より高い」と明記）と <strong>Unfamiliar sign-in properties</strong>（非対話型で検出された場合はトークン再生攻撃のリスクがあるためより厳しく精査する価値がある）
        </li>
      </ul>
      <p>
        ※ 本記事の攻撃者名・統計値・推奨設定は、Microsoft／Okta／各セキュリティベンダーの公表内容および報道に基づきます。製品仕様や推奨は更新されるため、設定時は最新の公式ドキュメントをご確認ください。ポータル上のラベル表記はドキュメント間でも揺れがあるため、実際の画面でご確認ください。
      </p>
    </ArticleLayout>
  );
}
