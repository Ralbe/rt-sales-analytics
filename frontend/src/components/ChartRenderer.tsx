"use client";

import type { ComponentProps } from "react";
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer, SVGRenderer } from "echarts/renderers";
import EChartsReactCore from "echarts-for-react/lib/core";
import "echarts/theme/v5";

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer, SVGRenderer]);

export default function ChartRenderer(props: ComponentProps<typeof EChartsReactCore>) {
  return <EChartsReactCore {...props} echarts={echarts} />;
}
