"use client";

import { useMemo, useRef, useState } from "react";

// 64bit の Snowflake ID は Number では精度が落ちる（2^53 超）ため、すべて BigInt で扱う。
type PresetId = "x" | "discord" | "custom";

type Field = {
  key: string;
  label: string;
  bits: number;
};

type Preset = {
  id: PresetId;
  label: string;
  epochMs: bigint;
  // 下位 22bit の内訳（上位から順に）。タイムスタンプは残りの上位ビット。
  fields: Field[];
  note: string;
};

const LOWER_BITS = 22;
const MAX_ID = (BigInt(1) << BigInt(63)) - BigInt(1);

const PRESETS: Preset[] = [
  {
    id: "x",
    label: "X（旧Twitter）",
    epochMs: BigInt("1288834974657"),
    fields: [
      { key: "datacenter", label: "Datacenter ID", bits: 5 },
      { key: "worker", label: "Worker ID", bits: 5 },
      { key: "sequence", label: "Sequence", bits: 12 },
    ],
    note: "エポック 1288834974657（2010-11-04 01:42:54.657 UTC）。ツイートやユーザーの ID に使われています。",
  },
  {
    id: "discord",
    label: "Discord",
    epochMs: BigInt("1420070400000"),
    fields: [
      { key: "worker", label: "Internal worker ID", bits: 5 },
      { key: "process", label: "Internal process ID", bits: 5 },
      { key: "sequence", label: "Increment", bits: 12 },
    ],
    note: "エポック 1420070400000（2015-01-01 00:00:00 UTC）。ユーザー・メッセージ・サーバー・チャンネルの ID に使われています。",
  },
  {
    id: "custom",
    label: "カスタム（エポックを指定）",
    epochMs: BigInt(0),
    fields: [
      { key: "machine", label: "Machine ID", bits: 10 },
      { key: "sequence", label: "Sequence", bits: 12 },
    ],
    note: "自社システムなど独自エポックの Snowflake 用。タイムスタンプ 41〜42bit + マシン 10bit + シーケンス 12bit の標準的な配置として分解します。",
  },
];

type Decoded = {
  id: bigint;
  timestampMs: bigint;
  fields: { label: string; bits: number; value: bigint }[];
  binary: string;
};

function decode(id: bigint, preset: Preset, epochMs: bigint): Decoded {
  const timestampMs = (id >> BigInt(LOWER_BITS)) + epochMs;
  let shift = LOWER_BITS;
  const fields = preset.fields.map((f) => {
    shift -= f.bits;
    const mask = (BigInt(1) << BigInt(f.bits)) - BigInt(1);
    return { label: f.label, bits: f.bits, value: (id >> BigInt(shift)) & mask };
  });
  return { id, timestampMs, fields, binary: id.toString(2).padStart(64, "0") };
}

// URL（x.com/.../status/123, discord.com/channels/.../123）を貼られても末尾の ID を拾う
function extractId(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) return trimmed;
  const matches = trimmed.match(/\d{15,20}/g);
  return matches ? matches[matches.length - 1] : trimmed;
}

function parseId(raw: string): { id: bigint | null; error: string | null } {
  const s = extractId(raw);
  if (!s) return { id: null, error: null };
  if (!/^\d+$/.test(s)) {
    return { id: null, error: "数字のみの ID、または ID を含む URL を入力してください。" };
  }
  const id = BigInt(s);
  if (id > MAX_ID) {
    return { id: null, error: "64bit 符号付き整数の範囲（最大 9223372036854775807）を超えています。" };
  }
  return { id, error: null };
}

function formatDate(ms: bigint): { utc: string; local: string } | null {
  const n = Number(ms);
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return null;
  const pad = (v: number, len = 2) => String(v).padStart(len, "0");
  const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
  return { utc: d.toISOString(), local };
}

function parseEpoch(raw: string): bigint | null {
  const s = raw.trim();
  if (!/^\d{1,15}$/.test(s)) return null;
  return BigInt(s);
}

const SEGMENT_COLORS = [
  "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  "bg-sky-500/20 text-sky-700 dark:text-sky-300",
  "bg-amber-500/20 text-amber-700 dark:text-amber-300",
  "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
];

export default function SnowflakeIdPage() {
  const [input, setInput] = useState("1382350606417817604");
  const [presetId, setPresetId] = useState<PresetId>("x");
  const [customEpoch, setCustomEpoch] = useState("1288834974657");

  const [genPresetId, setGenPresetId] = useState<PresetId>("x");
  const [genEpoch, setGenEpoch] = useState("1288834974657");
  const [machineId, setMachineId] = useState(1);
  const [count, setCount] = useState(5);
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const lastGen = useRef<{ ms: bigint; seq: bigint }>({ ms: BigInt(-1), seq: BigInt(0) });

  const preset = PRESETS.find((p) => p.id === presetId)!;
  const epoch = presetId === "custom" ? parseEpoch(customEpoch) : preset.epochMs;
  const parsed = useMemo(() => parseId(input), [input]);

  const decoded = useMemo(() => {
    if (parsed.id === null || epoch === null) return null;
    return decode(parsed.id, preset, epoch);
  }, [parsed.id, preset, epoch]);

  const others = useMemo(() => {
    if (parsed.id === null) return [];
    return PRESETS.filter((p) => p.id !== "custom").map((p) => ({
      label: p.label,
      date: formatDate(decode(parsed.id!, p, p.epochMs).timestampMs),
    }));
  }, [parsed.id]);

  const genPreset = PRESETS.find((p) => p.id === genPresetId)!;
  const genEpochValue = genPresetId === "custom" ? parseEpoch(genEpoch) : genPreset.epochMs;
  const machineBits = 10;
  const machineMax = (1 << machineBits) - 1;

  const generate = () => {
    if (genEpochValue === null) return;
    const now = BigInt(Date.now());
    if (now < genEpochValue) return;
    const safeCount = Math.max(1, Math.min(1000, Math.floor(count) || 1));
    const machine = BigInt(Math.max(0, Math.min(machineMax, Math.floor(machineId) || 0)));
    const out: string[] = [];
    let { ms, seq } = lastGen.current;
    let t = now > ms ? now : ms;
    if (t !== ms) seq = BigInt(-1);
    for (let i = 0; i < safeCount; i++) {
      seq += BigInt(1);
      // 同一ミリ秒で 4096 個を使い切ったら、実装と同じく次のミリ秒へ進める
      if (seq > BigInt(4095)) {
        t += BigInt(1);
        seq = BigInt(0);
      }
      const id =
        ((t - genEpochValue) << BigInt(LOWER_BITS)) |
        (machine << BigInt(12)) |
        seq;
      out.push(id.toString());
    }
    ms = t;
    lastGen.current = { ms, seq };
    setGenerated(out);
  };

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1200);
  };

  const inputClass =
    "w-full bg-black/5 dark:bg-white/5 rounded p-2 outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono text-sm";
  const selectClass =
    "bg-black/5 dark:bg-white/5 rounded p-2 outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm w-full";

  const segmentDefs = decoded
    ? [
        { label: "符号", bits: 1, color: "bg-black/10 dark:bg-white/10 text-black/50 dark:text-white/50" },
        { label: "タイムスタンプ", bits: 63 - LOWER_BITS, color: SEGMENT_COLORS[0] },
        ...preset.fields.map((f, i) => ({
          label: f.label,
          bits: f.bits,
          color: SEGMENT_COLORS[i + 1] ?? SEGMENT_COLORS[3],
        })),
      ]
    : [];
  const binarySegments = segmentDefs.map((seg, i) => {
    const start = segmentDefs.slice(0, i).reduce((sum, s) => sum + s.bits, 0);
    return { ...seg, part: decoded ? decoded.binary.slice(start, start + seg.bits) : "" };
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
        ❄️ Snowflake ID Decoder / Generator
      </h1>
      <p className="text-sm text-black/60 dark:text-white/60 mb-8">
        X（旧Twitter）や Discord などで使われる 64bit の Snowflake ID を、作成日時・マシン ID・シーケンス番号に分解します。
        ID だけで「いつ作られたか」が分かるので、投稿日時の確認や、ログに残った ID の調査に使えます。
        自分のシステム用に Snowflake ID を生成することもできます。処理はすべてブラウザ内で行い、入力した ID はサーバーに送信しません。
      </p>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-3">ID を分解する</h2>
        <div className="grid sm:grid-cols-[1fr_auto] gap-3 mb-3">
          <div>
            <label htmlFor="sf-input" className="text-sm font-medium block mb-2">
              Snowflake ID（または ID を含む URL）
            </label>
            <input
              id="sf-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="1382350606417817604 または https://x.com/…/status/…"
              className={inputClass}
              spellCheck={false}
              inputMode="numeric"
            />
          </div>
          <div>
            <label htmlFor="sf-preset" className="text-sm font-medium block mb-2">
              サービス
            </label>
            <select
              id="sf-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value as PresetId)}
              className={selectClass}
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {presetId === "custom" && (
          <div className="mb-3">
            <label htmlFor="sf-epoch" className="text-sm font-medium block mb-2">
              エポック（UNIX ミリ秒）
            </label>
            <input
              id="sf-epoch"
              type="text"
              value={customEpoch}
              onChange={(e) => setCustomEpoch(e.target.value)}
              className={inputClass}
              inputMode="numeric"
            />
            {epoch === null && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                エポックは 0 以上の整数（ミリ秒）で入力してください。
              </p>
            )}
          </div>
        )}
        <p className="text-xs text-black/50 dark:text-white/50 mb-4">{preset.note}</p>

        {parsed.error && (
          <div className="rounded border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-600 dark:text-red-400 text-xs">
            {parsed.error}
          </div>
        )}

        {decoded && (
          <div className="space-y-4">
            <div className="rounded border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
              <div className="text-xs text-black/50 dark:text-white/50 mb-1">作成日時</div>
              {(() => {
                const d = formatDate(decoded.timestampMs);
                if (!d) return <div className="text-sm">日時に変換できませんでした。</div>;
                return (
                  <>
                    <div className="font-mono text-base">{d.local}（この端末の時刻）</div>
                    <div className="font-mono text-xs text-black/60 dark:text-white/60 mt-1">
                      {d.utc}（UTC）
                    </div>
                    <div className="font-mono text-xs text-black/40 dark:text-white/40 mt-1">
                      UNIX ms: {decoded.timestampMs.toString()}
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="rounded-lg border border-black/10 dark:border-white/10 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-black/5 dark:bg-white/5 text-xs text-black/60 dark:text-white/60">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">項目</th>
                    <th className="text-left px-4 py-2 font-medium">ビット数</th>
                    <th className="text-left px-4 py-2 font-medium">値</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  <tr>
                    <td className="px-4 py-2">タイムスタンプ（エポックからの経過 ms）</td>
                    <td className="px-4 py-2 font-mono">{63 - LOWER_BITS}</td>
                    <td className="px-4 py-2 font-mono">{(decoded.id >> BigInt(LOWER_BITS)).toString()}</td>
                  </tr>
                  {decoded.fields.map((f) => (
                    <tr key={f.label}>
                      <td className="px-4 py-2">{f.label}</td>
                      <td className="px-4 py-2 font-mono">{f.bits}</td>
                      <td className="px-4 py-2 font-mono">{f.value.toString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <div className="text-xs text-black/50 dark:text-white/50 mb-2">64bit の内訳</div>
              <div className="font-mono text-xs break-all leading-6">
                {binarySegments.map((seg) => (
                  <span key={seg.label} className={`${seg.color} rounded px-0.5 mr-1`} title={seg.label}>
                    {seg.part}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 mt-2 text-xs">
                {binarySegments.map((seg) => (
                  <span key={seg.label} className="flex items-center gap-1">
                    <span className={`${seg.color} inline-block w-3 h-3 rounded`} />
                    {seg.label}（{seg.bits}bit）
                  </span>
                ))}
              </div>
            </div>

            {presetId !== "custom" && others.length > 0 && (
              <div className="text-xs text-black/60 dark:text-white/60">
                <div className="mb-1">どのサービスの ID か分からないときは、日時がもっともらしい方を選んでください:</div>
                <ul className="space-y-0.5">
                  {others.map((o) => (
                    <li key={o.label} className="font-mono">
                      {o.label}: {o.date ? o.date.local : "—"}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">ID を生成する</h2>
        <p className="text-xs text-black/50 dark:text-white/50 mb-3">
          現在時刻から Snowflake ID を作ります。テストデータや設計の検証用です（下位 22bit は マシン ID 10bit + シーケンス 12bit の標準配置）。
        </p>
        <div className="grid sm:grid-cols-3 gap-3 mb-3">
          <div>
            <label htmlFor="gen-preset" className="text-sm font-medium block mb-2">
              エポック
            </label>
            <select
              id="gen-preset"
              value={genPresetId}
              onChange={(e) => setGenPresetId(e.target.value as PresetId)}
              className={selectClass}
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id === "custom" ? "カスタム" : `${p.label} のエポック`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="gen-machine" className="text-sm font-medium block mb-2">
              マシン ID（0〜{machineMax}）
            </label>
            <input
              id="gen-machine"
              type="number"
              min={0}
              max={machineMax}
              value={machineId}
              onChange={(e) => setMachineId(parseInt(e.target.value, 10) || 0)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="gen-count" className="text-sm font-medium block mb-2">
              個数（1〜1000）
            </label>
            <input
              id="gen-count"
              type="number"
              min={1}
              max={1000}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)}
              className={inputClass}
            />
          </div>
        </div>
        {genPresetId === "custom" && (
          <div className="mb-3">
            <label htmlFor="gen-epoch" className="text-sm font-medium block mb-2">
              エポック（UNIX ミリ秒）
            </label>
            <input
              id="gen-epoch"
              type="text"
              value={genEpoch}
              onChange={(e) => setGenEpoch(e.target.value)}
              className={inputClass}
              inputMode="numeric"
            />
            {genEpochValue !== null && genEpochValue > BigInt(Date.now()) && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                エポックが未来の時刻になっています。
              </p>
            )}
          </div>
        )}
        <div className="flex gap-2 mb-4 flex-wrap">
          <button
            onClick={generate}
            disabled={genEpochValue === null}
            className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition disabled:opacity-50"
          >
            生成する
          </button>
          <button
            onClick={() => copy(generated.join("\n"), "all")}
            disabled={generated.length === 0}
            className="px-4 py-2 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-sm font-medium transition disabled:opacity-50"
          >
            {copied === "all" ? "コピーしました" : "全部コピー"}
          </button>
        </div>
        {generated.length > 0 && (
          <div className="rounded-lg border border-black/10 dark:border-white/10 divide-y divide-black/5 dark:divide-white/10 max-h-80 overflow-y-auto">
            {generated.map((g) => (
              <div key={g} className="flex items-center gap-3 px-4 py-2">
                <span className="font-mono text-sm flex-1 break-all">{g}</span>
                <button
                  onClick={() => {
                    setInput(g);
                    setPresetId(genPresetId);
                    if (genPresetId === "custom") setCustomEpoch(genEpoch);
                  }}
                  className="text-xs px-2 py-1 rounded border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  title="上の分解欄に入れる"
                >
                  分解
                </button>
                <button
                  onClick={() => copy(g, g)}
                  className="text-xs px-2 py-1 rounded border border-black/10 dark:border-white/10 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition"
                >
                  {copied === g ? "✓" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
