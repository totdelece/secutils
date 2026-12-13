import Link from "next/link";
import {
  ArticleFaq,
  Checklist,
  Code,
  KeyPoints,
  OperatorNote,
  ReadingLayout,
  Sources,
  TryTool,
  Verified,
} from "../../_components/ReadingLayout";
import { getArticle } from "@/lib/articles";

const article = getArticle("security", "mfa-totp-fido2")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={[
        "password-hashing",
        "password-strength",
        "oauth-oidc",
        "infostealer-session-hijacking",
        "device-code-phishing",
        "session-vs-jwt",
      ]}
      lede={
        <p>
          パスワードは漏れます。フィッシングで、サービスからの流出で、使い回しで。だから今の認証は、パスワードに別の要素を足す多要素認証（MFA）が標準になりつつあります。ただし、SMS・TOTP・パスキーのどれを選ぶかで、防げる攻撃は大きく違います。この記事では3つの方式の仕組みと弱点を、RFC と NIST のガイドライン、本サイトの TOTP Generator で確かめた結果をもとに説明します。
        </p>
      }
    >
      <KeyPoints>
        <li>
          強さの順は SMS ＜ TOTP ＜ パスキー（FIDO2 / WebAuthn）です。フィッシングに耐えられるのはパスキーだけで、SMS と TOTP は偽サイトに入力したコードを中継されると破られます。
        </li>
        <li>
          TOTP は、共有した秘密鍵と現在時刻から6桁を計算するだけの仕組みです。安全性は、サーバーが失敗の回数を制限していることにも支えられています。
        </li>
        <li>
          どの方式でも、アカウントの復旧手段が弱いと、そこから回り込まれます。バックアップコードの保管と、復旧経路の強さまで確認してください。
        </li>
      </KeyPoints>

      <h2>「2段階認証」で何が変わるのか</h2>
      <p>
        パスワードは、さまざまな経路で漏れます。
        <Link href="/learn/security/password-strength">エントロピーの高いパスワード</Link>
        を使っていても、サービス側が
        <Link href="/learn/security/password-hashing">安全なハッシュで保存していなければ</Link>
        、流出した時点で攻撃者の手に渡ります。
      </p>
      <p>
        この前提に立つと、パスワードだけで守るやり方には限界があります。そこで、パスワードに加えて別の要素で本人を確かめる <strong>MFA（Multi-Factor Authentication、多要素認証）</strong>が使われるようになりました。
      </p>

      <h2>3つの要素</h2>
      <p>
        MFA の「多要素」は、<strong>性質の違う要素を組み合わせる</strong>という意味です。同じ性質の要素を2つ重ねても、多要素にはなりません。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表1　認証の3つの要素</caption>
        <thead>
          <tr>
            <th scope="col">要素</th>
            <th scope="col">意味</th>
            <th scope="col">例</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">知識（Something you know）</th>
            <td data-label="意味">本人だけが知っているもの</td>
            <td data-label="例">パスワード、PIN、秘密の質問</td>
          </tr>
          <tr>
            <th scope="row">所有（Something you have）</th>
            <td data-label="意味">本人だけが持っているもの</td>
            <td data-label="例">スマートフォン、ハードウェアトークン、IC カード</td>
          </tr>
          <tr>
            <th scope="row">生体（Something you are）</th>
            <td data-label="意味">本人の身体的な特徴</td>
            <td data-label="例">指紋、顔、声、虹彩</td>
          </tr>
        </tbody>
      </table>
      <p>
        「パスワードと秘密の質問」はどちらも知識なので、MFA ではありません。「パスワードとスマートフォンへの SMS」は知識と所有、「パスワードと指紋」は知識と生体なので、どちらも MFA です。
      </p>

      <h2>方式1：SMS・音声通話のワンタイムコード</h2>
      <p>
        最も普及していますが、安全性の面ではおすすめしない方式です。米国 NIST のデジタル認証のガイドライン SP 800-63B（Rev.4、2025年7月）は、SMS や音声通話のように<strong>公衆電話網を使う方式を「制限付き（restricted）」の認証手段</strong>としています。ガイドラインの公開時点で、制限付きとされているのはこの方式だけです。
      </p>
      <p>弱点は次のとおりです。</p>
      <ul>
        <li>
          <strong>SIM スワップ</strong>：通信会社に本人を装って SIM を再発行させ、SMS を奪います。2019年には、当時の Twitter の CEO だったジャック・ドーシー氏のアカウントが、電話番号を奪われて乗っ取られました。
        </li>
        <li>
          <strong>SS7 への攻撃</strong>：携帯電話網の制御用プロトコルの弱点を突いて、SMS を傍受します。
        </li>
        <li>
          <strong>フィッシングに耐えられない</strong>：偽サイトに6桁のコードを入力させれば、その場で中継されて突破されます。
        </li>
      </ul>
      <p>
        それでも、パスワードだけよりははるかに安全です。SMS しか選べないサービスでは有効にしておき、TOTP やパスキーが選べるならそちらを選びます。
      </p>

      <h2>方式2：TOTP（認証アプリ）</h2>
      <p>
        スマートフォンの認証アプリ（Google Authenticator、Microsoft Authenticator、1Password など）が、30秒ごとに6桁の数字を表示する方式です。<strong>RFC 6238</strong> で標準化されているので、どのアプリでも同じように使えます。
      </p>
      <ol>
        <li>登録時に、サーバーが<strong>共有の秘密鍵（Base32 の文字列）</strong>を発行し、QR コードでアプリに渡します。</li>
        <li>アプリは、その秘密鍵と<strong>現在時刻を30秒単位で区切った値</strong>から HMAC を計算し、6桁の数字を作ります。</li>
        <li>サーバーも同じ計算をして照合します。</li>
      </ol>
      <Code label="TOTP の計算（既定の HMAC-SHA1 の場合）">{`TOTP = HMAC-SHA1(secret, floor(unix_time / 30)) を6桁に切り詰めた値`}</Code>
      <p>
        サーバーとアプリが通信するのは最初の登録のときだけで、ふだんの認証ではネットワークを使いません。SMS と違い、<strong>時計が合っていれば動きます</strong>。
      </p>

      <h3>本サイトの TOTP の計算は、RFC の答えと一致するか</h3>
      <p>
        「同じ秘密鍵と同じ時刻なら、誰が計算しても同じコードになる」ことを確かめました。RFC 6238 の付録 B には、決まった秘密鍵と時刻に対する正解のコード（テストベクタ）が載っています。本サイトの
        <Link href="/tools/totp">TOTP Generator</Link>
        の計算部分のコードをそのまま取り出して Node.js で実行し、この正解と照合しました。
      </p>
      <Verified when="2026年12月12日" env="Node.js、TOTP Generator の計算部分">
        <Code label="RFC 6238 付録 B のテストベクタとの照合（8桁）">{`        時刻(秒)  SHA-1        SHA-256      SHA-512
         59  94287082 ✓   46119246 ✓   90693936 ✓
 1111111109  07081804 ✓   68084774 ✓   25091201 ✓
 1111111111  14050471 ✓   67062674 ✓   99943326 ✓
 1234567890  89005924 ✓   91819424 ✓   93441116 ✓
 2000000000  69279037 ✓   90698825 ✓   38618901 ✓
20000000000  65353130 ✓   77737706 ✓   47863826 ✓
18/18 match`}</Code>
        <p>
          18件すべて一致しました。SHA-1 のテスト用の秘密鍵（ASCII の <code>12345678901234567890</code>）を Base32 にすると <code>GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ</code> になります。認証アプリや TOTP Generator に入力するのは、この Base32 の形式です。
        </p>
      </Verified>
      <p>
        認証アプリとサーバーが通信しなくても同じコードを出せるのは、このように<strong>計算方法が標準で完全に決まっている</strong>からです。6桁にすると、30秒の区切りでコードが切り替わる様子も分かります。
      </p>
      <Code label="30秒の区切りとコードの関係（SHA-1・6桁）">{`時刻 59秒 → 59÷30 = 1（切り捨て） → 287082
時刻 60秒 → 60÷30 = 2            → 359152
時刻 89秒 → 89÷30 = 2            → 359152（60〜89秒は同じコード）
時刻 90秒 → 90÷30 = 3            → 969429`}</Code>
      <p>
        59秒と60秒は1秒しか違いませんが、30で割った値が変わるので別のコードになります。コードを入力した直後に区切りをまたぐと失敗しかねないので、多くのサーバーは直前（と直後）の区切りのコードも受け付けます。
      </p>
      <TryTool toolSlug="totp" title="前・現在・次の3つのコードを並べて見る">
        <p>
          TOTP Generator は、前・現在・次の3つのコードを並べて表示します。サーバーが受け付ける許容幅を、目で見て確かめられます。
        </p>
      </TryTool>

      <h3>6桁の総当たりは、回数制限がないと破られる</h3>
      <p>
        6桁のコードは100万通りです。前後1区切りまで受け付けるサーバーなら、ある瞬間に正解になるコードは3つあるので、1回の推測で当たる確率は 3/1,000,000 です。攻撃者が推測を繰り返したとき、1回でも当たる確率を計算しました。
      </p>
      <table className="reading-table reading-table--stack">
        <caption>表2　推測の回数と、1回でも当たる確率</caption>
        <thead>
          <tr>
            <th scope="col">サーバー側の制限</th>
            <th scope="col">推測できる回数</th>
            <th scope="col">1回でも当たる確率</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">5回失敗でロック</th>
            <td data-label="回数">5回</td>
            <td data-label="確率">0.0015%</td>
          </tr>
          <tr>
            <th scope="row">制限なし（1秒に10回を1時間）</th>
            <td data-label="回数">36,000回</td>
            <td data-label="確率">約10.2%</td>
          </tr>
          <tr>
            <th scope="row">制限なし（1秒に10回を1日）</th>
            <td data-label="回数">864,000回</td>
            <td data-label="確率">約92.5%</td>
          </tr>
        </tbody>
      </table>
      <p>
        TOTP の安全性は「6桁を推測しにくいこと」だけでなく、<strong>サーバーが失敗の回数を制限していること</strong>に支えられています。制限がなければ、1日でほぼ確実に突破されます。TOTP の元になった HOTP の仕様（RFC 4226）も、失敗が続いたら待ち時間を延ばすなどの制限を設けるよう求めています。TOTP を自分で実装するなら、コードの計算よりもこちらを忘れないことが大切です。
      </p>
      <p>SMS と比べてよくなる点は次のとおりです。</p>
      <ul>
        <li>SIM スワップで奪われない（秘密鍵はスマートフォンの中にある）</li>
        <li>携帯電話網の弱点を経由しない</li>
        <li>サービス側に SMS の送信費用がかからない</li>
      </ul>
      <p>弱点もあります。</p>
      <ul>
        <li>
          <strong>フィッシングには弱い</strong>：偽サイトに6桁を入力させれば突破されます。攻撃者が本物のサイトとの間でやり取りを中継する、リアルタイムのフィッシングに弱いのは SMS と同じです。
        </li>
        <li>
          <strong>スマートフォンをなくすとログインできない</strong>：サービスごとにバックアップコードを保管しておく必要があります。
        </li>
        <li>
          <strong>サーバーが侵害されると秘密鍵が漏れる</strong>：サーバーはコードを計算するために、秘密鍵を元に戻せる形で保存しています。データベースが漏れると、TOTP のコードを作れてしまいます。
        </li>
      </ul>

      <h2>方式3：FIDO2・WebAuthn・パスキー</h2>
      <p>
        公開鍵暗号を使う認証です。「パスワードレス」「パスキー」と呼ばれているのはこの方式です。用語が混同されやすいので整理します。
      </p>
      <table className="reading-table">
        <caption>表3　FIDO2 まわりの用語</caption>
        <thead>
          <tr>
            <th scope="col">用語</th>
            <th scope="col">意味</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">FIDO2</th>
            <td>FIDO Alliance と W3C による認証の規格群の総称</td>
          </tr>
          <tr>
            <th scope="row">WebAuthn</th>
            <td>FIDO2 のうち、ブラウザから使う W3C の標準 API</td>
          </tr>
          <tr>
            <th scope="row">CTAP2</th>
            <td>FIDO2 のうち、ブラウザと認証器（YubiKey など）の間の通信プロトコル</td>
          </tr>
          <tr>
            <th scope="row">パスキー（Passkey）</th>
            <td>FIDO の仕組みで作る認証情報を、利用者向けに呼ぶ名前。2022年に Apple・Google・Microsoft が対応を進めると表明し、広まった</td>
          </tr>
        </tbody>
      </table>
      <p>仕組みは次のとおりです。</p>
      <ol>
        <li>登録時に、ブラウザや OS が<strong>そのサイト専用の鍵ペア</strong>を作ります。</li>
        <li><strong>秘密鍵はスマートフォンや PC、YubiKey の中に保管</strong>し、公開鍵だけをサーバーに送ります。</li>
        <li>ログイン時に、サーバーがランダムな値（チャレンジ）を送ります。</li>
        <li>認証器が指紋や PIN で本人を確かめてから、秘密鍵でチャレンジに署名します。</li>
        <li>サーバーは公開鍵で署名を検証します。</li>
      </ol>
      <p>TOTP や SMS との決定的な違いは次の4つです。</p>
      <ul>
        <li>
          <strong>フィッシングに強い</strong>：鍵ペアはサイトのドメインに結びついているので、偽サイトでは認証器が署名しません（オリジンの確認）。
        </li>
        <li>
          <strong>サーバーから漏れても安全</strong>：サーバーにあるのは公開鍵だけで、漏れても攻撃に使えません。
        </li>
        <li>
          <strong>パスワードをなくせる</strong>：パスワードと組み合わせなくても、認証器だけで認証が完結します。
        </li>
        <li>
          <strong>共有の秘密がない</strong>：サイトごとに独立した鍵ペアなので、1つのサイトの漏えいが他に波及しません。
        </li>
      </ul>
      <p>
        NIST の SP 800-63B Rev.4 も、多要素認証を求める水準（AAL2）のサービスには、フィッシングに耐えられる認証の選択肢を用意するよう求めています。
      </p>

      <h3>パスキーは端末をまたいで同期できる</h3>
      <p>
        従来の WebAuthn では、秘密鍵は特定の端末から出ないのが原則でした（YubiKey が代表例）。これだとスマートフォンを買い替えたときに、すべてのサービスから締め出されてしまいます。そこで、iCloud キーチェーン、Google パスワードマネージャー、1Password などで<strong>同期できるパスキー</strong>が使われるようになりました。
      </p>
      <ul>
        <li>iPhone で作ったパスキーが、iCloud キーチェーンで Mac や iPad に同期される</li>
        <li>Android で作ったパスキーが、Google アカウントで他の Android 端末に同期される</li>
        <li>同期しない YubiKey などの「端末に固定されたパスキー」も併用できる</li>
      </ul>
      <p>
        利用者から見ると、<strong>指紋や顔認証だけでログインが終わります</strong>。パスワードもコードも入力しません。これが「パスワードレス」と呼ばれる理由です。
      </p>

      <h2>使い分けの目安</h2>
      <table className="reading-table">
        <caption>表4　場面ごとのおすすめ</caption>
        <thead>
          <tr>
            <th scope="col">場面</th>
            <th scope="col">おすすめ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">銀行・暗号資産・メインのメール</th>
            <td>パスキーとハードウェアキー（パスキーは日常用、ハードウェアキーは復旧用）</td>
          </tr>
          <tr>
            <th scope="row">SaaS・開発ツール（GitHub など）</th>
            <td>パスキー、または TOTP</td>
          </tr>
          <tr>
            <th scope="row">SMS しか選べないサービス</th>
            <td>SMS でも有効にする（ないよりずっとよい）</td>
          </tr>
          <tr>
            <th scope="row">会社の業務システム</th>
            <td>SAML・OIDC で IdP（Okta、Microsoft Entra ID、Google Workspace など）につなぎ、IdP 側で MFA を必須にする</td>
          </tr>
        </tbody>
      </table>

      <h2>復旧手段が弱点になる</h2>
      <p>
        MFA を有効にするとき、<strong>アカウントの復旧手段が結局いちばんの弱点になる</strong>ことは知っておくべきです。
      </p>
      <ul>
        <li>パスキーの復旧に SMS が使われる → SMS の弱さが、復旧の経路から入り込む</li>
        <li>「秘密の質問でパスワードをリセット」が残っている → MFA をすべて回避される</li>
        <li>サポート窓口に電話して本人を装う → ソーシャルエンジニアリングが成立する</li>
      </ul>
      <p>理想は、<strong>復旧の経路にも同じ強さを求める</strong>ことです。</p>
      <ul>
        <li>サービスに登録するときに<strong>バックアップコード</strong>を受け取り、紙やパスワードマネージャーに保管する</li>
        <li>重要なアカウントには<strong>ハードウェアキーを2本</strong>登録する（1本なくしても困らない）</li>
        <li>「秘密の質問」が残っているサービスでは、答えをランダムな文字列にして実質的に使えなくする</li>
      </ul>

      <OperatorNote>
        <p>
          <Link href="/tools/totp">TOTP Generator</Link>
          を作る前は、「認証アプリの6桁の数字が30秒ごとに変わる」という程度の理解でした。仕組みを調べてみると、ランダムな数字を作っているのではなく、<strong>サーバーと認証アプリが共有している秘密鍵と現在時刻から、同じコードを計算しているだけ</strong>だと分かりました。両方が同じ秘密を持っている必要があることや、時刻のずれを考慮する必要があることも、ここで初めて理解できました。
        </p>
        <p>
          ふだん使っている MFA は Google Authenticator とパスキーです。認証アプリは一度設定するとかなり便利ですが、スマートフォンが手元にないとログインできない面倒さがあります。パスキーは、対応しているサービスなら指紋や端末の認証だけでログインできて楽です。ただ、サービスによって対応状況が違い、端末を変えたときに「このパスキーはどこに保存されているんだっけ」となることもあります。
        </p>
        <p>
          この戸惑いは、上の「復旧手段が弱点になる」の話とそのままつながっています。仕組みを理解していないと、復旧できるのかどうかが分かりにくく、結局 SMS などの弱い経路に頼ってしまいます。便利な方式ほど、復旧の経路まで含めて確認しておく大切さを感じています。
        </p>
      </OperatorNote>

      <h2>設定を見直すチェックリスト</h2>
      <Checklist>
        <li>メール・銀行・クラウドなど重要なアカウントで、パスキーかハードウェアキーを使えるものは切り替えた</li>
        <li>パスキーが使えないサービスでは、SMS より TOTP を選んだ</li>
        <li>各サービスのバックアップコードを、紙かパスワードマネージャーに保管した</li>
        <li>復旧の経路に SMS や秘密の質問が残っていないかを確認した</li>
        <li>重要なアカウントには、ハードウェアキーを2本登録した</li>
        <li>TOTP を自分で実装する場合、失敗の回数の制限と、秘密鍵の安全な保管を入れた</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>2026年12月13日に、各ページが公開されていることと、本文に引いた内容を確認しました。</p>
      <Sources
        items={[
          {
            title: "SP 800-63B-4, Digital Identity Guidelines: Authentication and Authenticator Management",
            publisher: "NIST（2025年7月）",
            url: "https://pages.nist.gov/800-63-4/sp800-63b.html",
            note: "公衆電話網を使う方式が唯一の制限付きの認証手段であること、AAL2 でのフィッシング耐性の選択肢",
          },
          {
            title: "RFC 6238: TOTP: Time-Based One-Time Password Algorithm",
            publisher: "IETF",
            url: "https://www.rfc-editor.org/rfc/rfc6238",
            note: "付録 B のテストベクタ",
          },
          {
            title: "RFC 4226: HOTP: An HMAC-Based One-Time Password Algorithm",
            publisher: "IETF",
            url: "https://www.rfc-editor.org/rfc/rfc4226",
            note: "失敗が続いたときの制限",
          },
          {
            title: "Web Authentication: An API for accessing Public Key Credentials",
            publisher: "W3C",
            url: "https://www.w3.org/TR/webauthn/",
          },
          {
            title: "New name for Azure Active Directory",
            publisher: "Microsoft Learn",
            url: "https://learn.microsoft.com/en-us/entra/fundamentals/new-name",
          },
        ]}
      />
    </ReadingLayout>
  );
}
