import { useState, useEffect, useRef } from "react";
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/shadcn/card";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/shadcn/chart";

export const description = "A line chart";

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
};

const formatRevenue = (amount, locale, currency) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

const now = new Date();
const currentYear = now.getFullYear();

export function DashboardChart({ badgeVisibility, arrowType, dataType, chartData, isoCode, currencyCode, yearlyRevenueGrowth }) {
  const [chartKey, setChartKey] = useState(0);
  const chartWrapperRef = useRef(null);

  const minimumScale = {
    INR: 50000,
    USD: 500,
    EUR: 500,
    GBP: 500,
    CAD: 500,
    AUD: 500,
  };

  const maxRevenue = Math.max(...chartData.map((d) => d.revenue ?? 0));
  const effectiveMax = Math.max(maxRevenue, minimumScale[currencyCode] ?? 500);
  const rawStep = effectiveMax / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let step;
  if (normalized <= 1) {
    step = magnitude;
  } else if (normalized <= 2) {
    step = 2 * magnitude;
  } else if (normalized <= 5) {
    step = 5 * magnitude;
  } else {
    step = 10 * magnitude;
  }

  const maxTick = Math.ceil(effectiveMax / step) * step;
  const ticks = Array.from({ length: Math.round(maxTick / step) + 1 }, (_, i) => i * step);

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
      <Card className="max-w-screen overflow-x-auto shadow-theme-shadow">
        <div className="min-w-190">
          <CardHeader>
            <div>
              <CardTitle>Annual Revenue Trend</CardTitle>
              <CardDescription>Jan – Dec {currentYear}</CardDescription>
            </div>

            <CardAction>
              <div className={`bg-green-bg px-2 py-1.5 rounded-xl flex gap-x-1 items-center ${badgeVisibility}`}>
                <span className={`material-symbols-outlined text-[11px]! text-theme-green ${arrowType}`}>arrow_outward</span>
                <span className={`text-theme-green font-medium text-[12px] leading-none ${dataType}`}>{`${yearlyRevenueGrowth < 0 ? "-" : "+"}${yearlyRevenueGrowth}% YoY`}</span>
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
                    width="auto"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={15}
                    domain={[0, maxTick]}
                    ticks={ticks}
                    tick={{
                      fill: "var(--theme-text-secondary)",
                      fontSize: 11,
                    }}
                    tickFormatter={(value) => {
                      if (value === 0) {
                        return formatRevenue(0, `en-${isoCode}`, currencyCode);
                      }

                      return new Intl.NumberFormat(`en-${isoCode}`, {
                        style: "currency",
                        currency: currencyCode,
                        notation: "compact",
                        maximumFractionDigits: 2,
                      }).format(value);
                    }}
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

                  <ChartTooltip cursor={false} isoCode={isoCode} currencyCode={currencyCode} content={<ChartTooltipContent hideLabel />} />
                  <Area type="monotone" dataKey="revenue" stroke="none" fill="url(#revenueGradient)" tooltipType="none" animationDuration={2400} animationBegin={0} />
                  <Line dataKey="revenue" type="monotone" stroke="var(--theme-violet-bg)" strokeWidth={2} dot={false} animationDuration={1000} animationBegin={0} />
                </ComposedChart>
              </ChartContainer>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
