import { useState, useEffect, useRef } from "react";
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/shadcn/card";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/shadcn/chart";

export const description = "A line chart";

const chartData = [
  { month: "January", revenue: 800000 },
  { month: "February", revenue: 1000000 },
  { month: "March", revenue: 900000 },
  { month: "April", revenue: 1330000 },
  { month: "May", revenue: 1200000 },
  { month: "June", revenue: 1600000 },
  { month: "July", revenue: 1400000 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
};

const maxRevenue = Math.max(...chartData.map((d) => d.revenue));
const maxTick = Math.ceil(maxRevenue / 500000) * 500000;
const ticks = Array.from({ length: maxTick / 500000 + 1 }, (_, i) => i * 500000);

export function DashboardChart() {
  const [chartKey, setChartKey] = useState(0);
  const chartWrapperRef = useRef(null);

  useEffect(() => {
    if (!chartWrapperRef.current) return;

    let timeout;

    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);

      timeout = setTimeout(() => {
        setChartKey((k) => k + 1);
      }, 50);
    });

    observer.observe(chartWrapperRef.current);

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="mb-5">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Yearly Revenue Trend</CardTitle>
            <CardDescription>Jan – Dec 2026</CardDescription>
          </div>

          <CardAction>
            <div className={`bg-green-bg px-2 py-1.5 rounded-xl flex gap-x-1 items-center`}>
              <span className={`material-symbols-outlined text-[11px]! text-theme-green`}>arrow_outward</span>
              <span className={`text-theme-green font-medium text-[12px] leading-none`}>+18.4% YoY</span>
            </div>
          </CardAction>
        </CardHeader>

        <CardContent>
          <div ref={chartWrapperRef}>
            <ChartContainer config={chartConfig}>
              <ComposedChart
                key={chartKey}
                accessibilityLayer
                data={chartData}
                margin={{
                  top: 4,
                  left: 12,
                  right: 12,
                }}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-violet-bg)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--theme-violet-bg)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" />

                <YAxis
                  width={43}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={15}
                  domain={[0, maxTick]}
                  ticks={ticks}
                  tick={{
                    fill: "var(--theme-text-secondary)",
                    fontSize: 11,
                  }}
                  tickFormatter={(value) => (value === 0 ? "₹0L" : `₹${(value / 100000).toFixed(1)}L`)}
                />
                <XAxis
                  dataKey="month"
                  tick={{
                    fill: "var(--theme-text-secondary)",
                    fontSize: 11,
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => value.slice(0, 3)}
                />

                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Area type="monotone" dataKey="revenue" stroke="none" fill="url(#revenueGradient)" tooltipType="none" />
                <Line dataKey="revenue" type="monotone" stroke="var(--theme-violet-bg)" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
