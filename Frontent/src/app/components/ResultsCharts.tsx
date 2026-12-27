import { lazy, Suspense } from "react";

const ResultsChart = lazy(() => import("./ResultsChart"));

interface Chart {
  type?: string;
  data?: { labels?: string[]; values?: number[] };
}

/** The charts of a project or paper that have data. */
export function drawableCharts(charts: Chart[]) {
  return charts.filter((chart) => chart?.type === "bar" && chart.data?.labels?.length && chart.data.values);
}

export default function ResultsCharts({ charts }: { charts: Chart[] }) {
  return drawableCharts(charts).map((chart, index) => (
    <Suspense key={index} fallback={<div className="h-[280px]" />}>
      <ResultsChart labels={chart.data!.labels!} values={chart.data!.values!} />
    </Suspense>
  ));
}
