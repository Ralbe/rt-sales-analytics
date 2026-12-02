"use client";

import type { EChartsOption } from "echarts";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { FONT_CHANGED_EVENT } from "./FontSettings";

const ReactECharts = dynamic(() => import("./ChartRenderer"), { ssr: false });

export const PALETTE = ["#7700FF", "#FF4F12", "#B478FF", "#D9BEFF"];

export function Chart({ option, printable = false }: { option: EChartsOption; printable?: boolean }) {
  const [ready, setReady] = useState(false);
  const [font, setFont] = useState("");
  useEffect(() => {
    const updateFont = () => setFont(getComputedStyle(document.documentElement).getPropertyValue("--font").trim());
    updateFont();
    window.addEventListener(FONT_CHANGED_EVENT, updateFont);
    return () => window.removeEventListener(FONT_CHANGED_EVENT, updateFont);
  }, []);
  return (
    <div className={printable ? "print-chart" : undefined} data-print-chart={printable ? (ready ? "ready" : "pending") : undefined} style={printable ? undefined : { height: "100%", width: "100%" }}>
      <ReactECharts
        theme="v5"
        option={{
          color: PALETTE,
          animationDuration: 300,
          ...option,
          textStyle: { ...option.textStyle, fontFamily: font || "Arial, sans-serif" },
          ...(printable ? { animation: false } : {}),
        }}
        style={{ height: "100%", width: "100%" }}
        notMerge
        lazyUpdate={!printable}
        opts={printable ? { renderer: "svg" } : undefined}
        onChartReady={printable ? (chart) => {
          chart.resize();
          // Callback дочернего графика может сработать до установки ref родительского контейнера.
          setReady(true);
        } : undefined}
      />
    </div>
  );
}
