"use client";

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PolarAngleAxis,
} from "recharts";

export function OpenRateGauge({ rate }: { rate: number }) {
  const data = [{ value: rate, fill: "hsl(var(--primary))" }];

  return (
    <div className="rounded-xl border bg-card p-6 flex flex-col items-center">
      <h3 className="font-semibold text-lg mb-2">Avg Open Rate</h3>
      <div className="relative w-[160px] h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            startAngle={180}
            endAngle={0}
            data={data}
            barSize={12}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background
              dataKey="value"
              cornerRadius={6}
              angleAxisId={0}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pt-4">
          <span className="text-2xl font-bold">{rate}%</span>
        </div>
      </div>
    </div>
  );
}
