"use client"

import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { slaComplianceData, requestsByTypeData } from "@/lib/data"
import type { ChartConfig } from "@/components/ui/chart"

const requestsChartConfig = {
  value: {
    label: "Count",
  },
  Leave: {
    label: "Leave",
    color: "hsl(var(--chart-1))",
  },
  Medical: {
    label: "Medical",
    color: "hsl(var(--chart-2))",
  },
  "On-Duty": {
    label: "On-Duty",
    color: "hsl(var(--chart-3))",
  },
  Certificate: {
    label: "Certificate",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig

const slaChartConfig = {
  requests: {
    label: "Requests",
  },
  "On Time": {
    label: "On Time",
    color: "hsl(var(--chart-2))",
  },
  "Near SLA": {
    label: "Near SLA",
    color: "hsl(var(--chart-4))",
  },
  Breached: {
    label: "Breached",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function RequestCharts() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Requests by Type</CardTitle>
          <CardDescription>January - July 2024</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={requestsChartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={requestsByTypeData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                stroke="hsl(var(--muted-foreground))"
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dashed" />}
              />
               <Bar dataKey="value" radius={4}>
                  {requestsByTypeData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                  ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">SLA Compliance</CardTitle>
          <CardDescription>Overall compliance status</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <ChartContainer
            config={slaChartConfig}
            className="mx-auto aspect-square max-h-[250px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie data={slaComplianceData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                {slaComplianceData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} className="stroke-background hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"/>
                ))}
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/3 [&>*]:justify-center"
              />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
