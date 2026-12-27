import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const TICK = { fontSize: 12, fill: "var(--muted-foreground)" };

/** In its own file, so the chart library loads only for entries that have a chart. */
export default function ResultsChart({ labels, values }: { labels: string[]; values: number[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={labels.map((name, index) => ({ name, value: values[index] }))}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="name" stroke="var(--border-active)" tick={TICK} />
        <YAxis stroke="var(--border-active)" tick={TICK} />
        <Tooltip
          contentStyle={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            color: "var(--foreground)",
            fontSize: 12,
          }}
        />
        <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
