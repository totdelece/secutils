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

/* =======================================================================
   パスワード強度（2026-12-26 作り直し）
   ・速度は Node.js v24.15.0 / Intel Core i5-1135G7 の1スレッドで実測（bench スクリプトはリポジトリ外）。
     MD5/SHA-256 は createHash を1回ずつ呼ぶオーバーヘッド込み＝攻撃ツールよりずっと遅い。
     「何年」は絶対値ではなく、方式ごとの比較として載せる。GPU の具体的な速度は裏取りしていないので書かない。
   ・漏えい回数は Have I Been Pwned の Pwned Passwords（k-匿名性 API。SHA-1 の先頭5文字だけ送信）で 2026-12-26 に取得。
   ・本サイトの辞書は WORDLIST_SIZE = 1,215 語（src/lib/wordlist.ts）。旧版の「7,000語から5語で64bit」は
     本サイトのツールの数字ではないので、ツールの実際の値（5語で約51bit）を明記する。
   ・旧版の「GPU 1台で何時間」の表と「SHA-256 比10万倍」は出典がないので削除。
   ======================================================================= */

const article = getArticle("security", "password-strength")!;

export default function Page() {
  return (
    <ReadingLayout
      article={article}
      related={["password-hashing", "mfa-totp-fido2", "secure-randomness", "infostealer-session-hijacking"]}
      lede={
        <p>
          「8文字以上、大文字・数字・記号を必ず含める」というルールは、今の基準では推奨されていません。この記事では、パスワードの強さを「攻撃者が試す回数」で数え、実際にハッシュの計算速度を測った結果と、漏えい済みのパスワードの件数を照会した結果から、何がパスワードを強くするのかを確かめます。
        </p>
      }
    >
      <KeyPoints>
        <li>
          パスワードの強さは、攻撃者が試す必要のある回数（エントロピー）で決まります。記号を足すより、1文字長くする方が効きます。
        </li>
        <li>
          記号を入れた「複雑そうな」パスワードでも、人が考えたものは漏えい済みのリストに載っています。<code>P@ssw0rd</code> は 6,421,554 回見つかりました。ランダムに生成したものだけが、計算どおりの強さを持ちます。
        </li>
        <li>
          総当たりにかかる時間は、サービスがパスワードをどう保存しているかで何万倍も変わります。手元の計測では、bcrypt（cost 10）は SHA-256 の約3万分の1の速さでした。
        </li>
      </KeyPoints>

      <h2>強さは「試す回数」で数える</h2>
      <p>
        パスワードの強さは、攻撃者が当てるまでに最悪で何通り試す必要があるかで表せます。その回数を2の何乗かで表したものが<strong>エントロピー（単位は bit）</strong>です。ランダムに生成したパスワードなら、使える文字の種類 N と長さ L から計算できます。
      </p>
      <Code label="ランダムに生成したパスワードのエントロピー">{`エントロピー (bit) = L × log2(N)

例: 英小文字だけ（N = 26）で 8 文字
  8 × log2(26) ≈ 8 × 4.70 ≈ 37.6 bit
  → 2^37.6 ≈ 2,100 億通り`}</Code>
      <table className="reading-table">
        <caption>表1　文字の種類と長さごとのエントロピー</caption>
        <thead>
          <tr>
            <th scope="col">使う文字</th>
            <th scope="col">N</th>
            <th scope="col">8文字</th>
            <th scope="col">12文字</th>
            <th scope="col">16文字</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">英小文字</th>
            <td>26</td>
            <td>37.6 bit</td>
            <td>56.4 bit</td>
            <td>75.2 bit</td>
          </tr>
          <tr>
            <th scope="row">英数字</th>
            <td>62</td>
            <td>47.6 bit</td>
            <td>71.5 bit</td>
            <td>95.3 bit</td>
          </tr>
          <tr>
            <th scope="row">英数字＋記号</th>
            <td>94</td>
            <td>52.4 bit</td>
            <td>78.7 bit</td>
            <td>104.9 bit</td>
          </tr>
        </tbody>
      </table>
      <p>
        8文字の英数字に記号を足すと、エントロピーは 47.6 → 52.4 bit で、増えるのは約4.8 bit です。一方、英数字＋記号のまま1文字長くすると約6.6 bit 増えます。<strong>記号を必須にするより、長くする方が効きます</strong>。英数字だけでも16文字あれば、記号入りの12文字より強くなります。
      </p>
      <p>
        ただし、この計算が成り立つのは<strong>ランダムに生成した場合だけ</strong>です。人が考えたパスワードは、使える文字の種類が多くても、実際にはずっと少ない候補の中から選ばれています。それを確かめたのが次の照会です。
      </p>

      <h2>「複雑そうな」パスワードは、もう漏れている</h2>
      <p>
        Have I Been Pwned の <strong>Pwned Passwords</strong> は、過去の漏えい事件で流出したパスワードを集めたデータベースです。照会するときに送るのはパスワードの SHA-1 ハッシュの先頭5文字だけで、パスワード自体は送られません（k-匿名性という方式）。よく見かける形のパスワードを照会しました。
      </p>
      <table className="reading-table">
        <caption>表2　漏えい済みのパスワードとして見つかった回数</caption>
        <thead>
          <tr>
            <th scope="col">パスワード</th>
            <th scope="col">見つかった回数</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <code>password</code>
            </th>
            <td>52,373,976</td>
          </tr>
          <tr>
            <th scope="row">
              <code>qwerty123</code>
            </th>
            <td>13,871,745</td>
          </tr>
          <tr>
            <th scope="row">
              <code>P@ssw0rd</code>
            </th>
            <td>6,421,554</td>
          </tr>
          <tr>
            <th scope="row">
              <code>Password1!</code>
            </th>
            <td>585,195</td>
          </tr>
          <tr>
            <th scope="row">
              <code>Passw0rd!</code>
            </th>
            <td>175,733</td>
          </tr>
          <tr>
            <th scope="row">
              <code>correcthorsebatterystaple</code>
            </th>
            <td>4,173</td>
          </tr>
          <tr>
            <th scope="row">
              <code>correct horse battery staple</code>
            </th>
            <td>391</td>
          </tr>
        </tbody>
      </table>
      <Verified when="2026年12月26日" env="Pwned Passwords の range API">
        <p>
          <code>Password1!</code> は大文字・小文字・数字・記号をすべて含み、多くのサービスの「複雑さのルール」を満たします。それでも58万回以上見つかりました。記号を数字や文字に置き換える（<code>a</code> → <code>@</code>、<code>o</code> → <code>0</code>）変形は、攻撃ツールが最初に試すパターンです。
        </p>
      </Verified>
      <p>
        最後の2つは、「ランダムな英単語を4つ並べると強い」という説明でよく例に使われるフレーズです。<strong>例として有名になったフレーズそのもの</strong>は、もうランダムではありません。パスフレーズも、自分で考えずに生成してください。
      </p>
      <p>
        攻撃者は、こうした漏えい済みのリストや、よくある変形の規則から順に試します。そのため、人が考えたパスワードは、表1の計算よりずっと早く当てられます。NIST のガイドラインが、サービス側に「よく使われるパスワードや漏えい済みのパスワードを拒否すること」を求めているのはこのためです。
      </p>

      <h2>総当たりの時間は、保存方式で何万倍も変わる</h2>
      <p>
        サービスからパスワードのハッシュが漏えいすると、攻撃者は手元の計算機で好きなだけ候補を試せます。このとき、1秒に何回試せるかは、サービスがパスワードをどの方式で保存していたかで決まります。手元のノート PC の CPU 1スレッドで、方式ごとの1秒あたりの計算回数を測りました。
      </p>
      <table className="reading-table">
        <caption>表3　保存方式ごとの、1秒あたりに試せる回数（CPU 1スレッド）</caption>
        <thead>
          <tr>
            <th scope="col">方式と設定</th>
            <th scope="col">1秒あたり</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">MD5</th>
            <td>約41万回</td>
          </tr>
          <tr>
            <th scope="row">SHA-256</th>
            <td>約37万回</td>
          </tr>
          <tr>
            <th scope="row">Argon2id（メモリ 19 MiB、反復 2、並列度 1）</th>
            <td>12.6回</td>
          </tr>
          <tr>
            <th scope="row">bcrypt（cost 10）</th>
            <td>11.9回</td>
          </tr>
          <tr>
            <th scope="row">PBKDF2-HMAC-SHA256（60万回）</th>
            <td>8.3回</td>
          </tr>
          <tr>
            <th scope="row">bcrypt（cost 12）</th>
            <td>3.0回</td>
          </tr>
          <tr>
            <th scope="row">scrypt（N = 2^17、r = 8、p = 1）</th>
            <td>3.0回</td>
          </tr>
        </tbody>
      </table>
      <Verified when="2026年12月26日" env="Node.js v24.15.0・Intel Core i5-1135G7 の1スレッド">
        <p>
          各方式を2秒以上くり返し実行し、回数を時間で割りました。Argon2id・PBKDF2・scrypt は Node.js の標準の <code>crypto</code> モジュール、bcrypt は JavaScript で書かれた <code>bcryptjs</code> を使いました。設定値は OWASP の Password Storage Cheat Sheet が示す最低ラインに合わせています。MD5 と SHA-256 は1回ごとに関数を呼び出す手間を含むため、攻撃専用のツールよりずっと遅い数字です。
        </p>
      </Verified>
      <p>
        この PC では、SHA-256 は bcrypt（cost 10）の<strong>約3万倍</strong>の速さで候補を試せました。速いハッシュ関数は、データの改ざん検知のように「速いほどよい」用途のために作られています。パスワードの保存には、わざと遅くした専用の方式を使います。
      </p>
      <p>表3の速さで、表1のパスワードを全通り試すのにかかる時間を計算すると、次のようになります。</p>
      <table className="reading-table">
        <caption>表4　全通り試すのにかかる時間（表3の速さで計算）</caption>
        <thead>
          <tr>
            <th scope="col">パスワード</th>
            <th scope="col">エントロピー</th>
            <th scope="col">SHA-256 で保存</th>
            <th scope="col">bcrypt（cost 10）で保存</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">英小文字8文字</th>
            <td>37.6 bit</td>
            <td>6.6日</td>
            <td>約560年</td>
          </tr>
          <tr>
            <th scope="row">英数字8文字</th>
            <td>47.6 bit</td>
            <td>約19年</td>
            <td>約58万年</td>
          </tr>
          <tr>
            <th scope="row">英数字16文字</th>
            <td>95.3 bit</td>
            <td>約4×10^15年</td>
            <td>約1×10^20年</td>
          </tr>
        </tbody>
      </table>
      <p>
        この数字は、<strong>一般的なノート PC の CPU 1スレッドで試した場合</strong>です。攻撃者は GPU や多数のマシンを並べて、この何倍もの速さで試します。表4の時間を「安全な年数」として読むのではなく、<strong>方式と長さで桁がどれだけ変わるか</strong>を見てください。英数字8文字は、SHA-256 で保存されていれば1台の CPU でも約19年で全通り試せる計算で、並列化すれば現実的な時間になります。一方、ランダムな英数字16文字なら、保存方式に関係なく総当たりは現実的ではありません。
      </p>
      <p>
        サービスを作る側がパスワードをどう保存すべきかは、<Link href="/learn/security/password-hashing">パスワードのハッシュ化の解説</Link>にまとめています。
      </p>

      <h2>パスフレーズは、辞書の大きさで強さが決まる</h2>
      <p>
        ランダムに選んだ単語を並べる<strong>パスフレーズ</strong>は、長くても覚えやすいのが利点です。強さは、辞書の単語数 W と、選ぶ単語の数 K で決まります。
      </p>
      <Code label="ランダムに選んだパスフレーズのエントロピー">{`エントロピー (bit) = K × log2(W)

7,000 語の辞書から 5 語:  5 × log2(7000) ≈ 63.9 bit
1,215 語の辞書から 5 語:  5 × log2(1215) ≈ 51.2 bit
1,215 語の辞書から 7 語:  7 × log2(1215) ≈ 71.7 bit`}</Code>
      <p>
        本サイトの <Link href="/tools/password-generator">Password Generator</Link> のパスフレーズ用の辞書は <strong>1,215語</strong>です。そのため、初期設定の5語は約51 bit で、大きな辞書を使う生成ツールの5語より弱くなります。表1でいえば、英数字8〜9文字と同じくらいです。
      </p>
      <p>
        ログイン試行の回数を制限しているサービスのパスワードなら、5語でも十分に推測されにくい強さです。ただし、パスワードマネージャーのマスターパスワードのように、漏えいした暗号化データを手元で何度でも試されうるものには、<strong>7語（約72 bit）以上</strong>にしてください。単語の数を1つ増やすごとに、約10 bit 強くなります。
      </p>
      <p>
        どちらの場合も、単語を自分で選んではいけません。「I love my dog」のような自然な文は、単語どうしのつながりが予想できるので、計算どおりの強さになりません。
      </p>

      <TryTool toolSlug="password-generator" title="長さと単語数を変えて、エントロピーの変化を見る">
        <p>
          Password Generator は、生成したパスワードのエントロピーをその場で表示します。パスワードの長さを1文字ずつ増やしたときと、記号を含めたときの増え方を比べてみてください。パスフレーズでは、単語数を5から7に増やすと、表示が約51 bit から約72 bit に変わります。生成には <code>crypto.getRandomValues</code> を使い、結果はサーバーに送られません。
        </p>
      </TryTool>

      <h2>NIST のガイドラインは「長さ」を求め、「複雑さ」を禁じている</h2>
      <p>
        米国 NIST のデジタル認証ガイドラインは、2025年7月に <strong>SP 800-63B-4</strong> として改訂されました。パスワードを受け付けるサービス側への要件で、次のように定めています。
      </p>
      <ul>
        <li>パスワードだけで認証する場合は、<strong>15文字以上</strong>を求めなければならない（多要素認証の一部として使う場合は8文字以上）</li>
        <li>最大の長さは、少なくとも64文字まで認めるべき</li>
        <li>
          文字の種類を混ぜるなどの<strong>組み合わせのルールを課してはならない</strong>（SHALL NOT）
        </li>
        <li>
          <strong>定期的な変更を求めてはならない</strong>（SHALL NOT）。ただし、漏えいの証拠があれば変更させる
        </li>
        <li>よく使われるパスワードや漏えい済みのパスワードのリストと照合し、該当すれば別のものを選ばせる</li>
      </ul>
      <p>
        この記事で確かめたことと、同じ方向を向いています。記号を必須にしても強さはあまり増えず（表1）、人が考えたパスワードは記号入りでも漏えいリストに載っています（表2）。効くのは長さと、ランダムであることです。
      </p>

      <h2>利用者としてやること</h2>
      <ol>
        <li>
          <strong>パスワードは覚えずに、パスワードマネージャーに生成させる。</strong>サービスごとに、ランダムな16文字以上のものを使います。
        </li>
        <li>
          <strong>使い回さない。</strong>1つのサービスから漏れたパスワードは、他のサービスで真っ先に試されます。
        </li>
        <li>
          <strong>マスターパスワードだけは、生成したパスフレーズを覚える。</strong>本サイトの辞書なら7語以上にします。
        </li>
        <li>
          <strong>多要素認証を有効にする。</strong>パスワードがどれだけ強くても、フィッシングで入力させられたり、端末から盗まれたりすれば意味がありません。パスキーが使えるならパスキーを選びます（<Link href="/learn/security/mfa-totp-fido2">MFA・TOTP・FIDO2・パスキーの違い</Link>）。
        </li>
      </ol>

      <OperatorNote>
        <p>
          Password Generator を作る前は、パスワードは「大文字・小文字・数字・記号を混ぜて、ある程度複雑にしておけばいい」と考えていました。エントロピーや総当たり攻撃について調べていくうちに、複雑さよりも長さや使い回さないことの方が重要だと分かりました。
        </p>
        <p>
          それからは、サービスごとに別のパスワードを使うことを意識し、全部を覚えるのは現実的ではないので、パスワードマネージャーで長くてランダムなパスワードを生成するようになりました。「自分が覚えられるパスワードを作る」から「覚える必要のないパスワードを生成して管理する」へと考え方が変わったのは、大きな変化でした。
        </p>
      </OperatorNote>

      <h2>チェックリスト</h2>
      <p>サービスを作る側として確認する項目です。</p>
      <Checklist>
        <li>パスワードだけで認証する場合、15文字以上を求めている</li>
        <li>64文字以上の長いパスワードや、スペースを受け付けている</li>
        <li>「記号を必ず含める」などの組み合わせのルールを課していない</li>
        <li>定期的な変更を強制していない（漏えいの疑いがあるときだけ変更させる）</li>
        <li>登録時に、よく使われるパスワード・漏えい済みのパスワードを拒否している</li>
        <li>保存には Argon2id・scrypt・bcrypt・PBKDF2 のいずれかを、推奨値以上の設定で使っている（MD5 や SHA-256 をそのまま使っていない）</li>
        <li>ログイン試行の回数を制限している</li>
      </Checklist>

      <ArticleFaq slug={article.slug} />

      <h2>参考資料</h2>
      <p>2026年12月26日に、各ページが公開されていることと、本文に引いた内容を確認しました。</p>
      <Sources
        items={[
          {
            title: "NIST SP 800-63B-4: Digital Identity Guidelines — Authentication and Authenticator Management（3.1.1 Passwords）",
            publisher: "NIST",
            url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/",
            note: "15文字以上、組み合わせのルールと定期変更の禁止、漏えい済みパスワードとの照合",
          },
          {
            title: "SP 800-63B-4（Final, July 2025）",
            publisher: "NIST CSRC",
            url: "https://csrc.nist.gov/pubs/sp/800/63/b/4/final",
          },
          {
            title: "Password Storage Cheat Sheet",
            publisher: "OWASP",
            url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
            note: "Argon2id・scrypt・bcrypt・PBKDF2 の推奨設定",
          },
          {
            title: "Pwned Passwords",
            publisher: "Have I Been Pwned",
            url: "https://haveibeenpwned.com/Passwords",
            note: "k-匿名性による照会の仕組み",
          },
        ]}
      />
    </ReadingLayout>
  );
}
