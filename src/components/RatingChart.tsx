"use client";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { RatingPoint } from "@/lib/data";
import { useI18n } from "@/i18n/client";

export interface Series {
  name: string;
  color: string;
  points: RatingPoint[];
}

const ts = (d: string) => Date.parse(d);
function Tip({ active, payload }: { active?: boolean; payload?: { payload: RatingPoint & { t: number }; color: string; name: string }[] }) {
  const { t, date } = useI18n();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-ink px-3 py-2 text-xs shadow-xl">
      {payload.map((p) => {
        const d = p.payload;
        return (
          <div key={p.name} className="space-y-0.5 py-1">
            <div className="font-semibold" style={{ color: p.color }}>{p.name}</div>
            <div className="text-mute">{date(new Date(d.t).toISOString())}</div>
            {d.opponent ? (
              <div>
                <span className={d.result === "W" ? "text-win" : d.result === "L" ? "text-loss" : "text-draw"}>{d.result}</span> {t.common.vs} {d.opponent} · {d.method}
              </div>
            ) : (
              <div className="text-mute">{t.fighter.checkpoint}</div>
            )}
            <div>
              <span className="font-semibold tabular">{Math.round(d.rating)}</span>
              {d.change !== 0 && (
                <span className={`ml-2 tabular ${d.change > 0 ? "text-win" : "text-loss"}`}>
                  {d.change > 0 ? "+" : ""}
                  {Math.round(d.change)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RatingChart({ series, height = 300 }: { series: Series[]; height?: number }) {
  const { date } = useI18n();
  const fmt = (t: number) => date(new Date(t).toISOString(), { month: "short", year: "numeric" });
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer>
        <LineChart margin={{ top: 10, right: 16, bottom: 0, left: -8 }}>
          <CartesianGrid stroke="#26262c" vertical={false} />
          <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={fmt} stroke="#8b8b96" fontSize={11} tickLine={false} />
          <YAxis domain={["auto", "auto"]} stroke="#8b8b96" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<Tip />} cursor={{ stroke: "#3f3f46" }} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s) => (
            <Line
              key={s.name}
              name={s.name}
              data={s.points.map((p) => ({ ...p, t: ts(p.date) }))}
              dataKey="rating"
              stroke={s.color}
              strokeWidth={2.5}
              dot={(props: { cx?: number; cy?: number; payload?: RatingPoint; index?: number }) => {
                const p = props.payload;
                if (!p?.opponent) return <g key={props.index} />;
                const c = p.result === "W" ? "#22c55e" : p.result === "L" ? "#ef4444" : "#9ca3af";
                return <circle key={props.index} cx={props.cx} cy={props.cy} r={4.5} fill={c} stroke="#0b0b0d" strokeWidth={2} />;
              }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
