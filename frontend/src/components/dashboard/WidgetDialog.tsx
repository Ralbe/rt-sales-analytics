"use client";

import { useState } from "react";
import { ModalDialog } from "@/components/ModalDialog";

import type { ChartKind, GroupBy, KpiKey, Widget, WidgetConfig, WidgetType } from "@/lib/types";

import { CHARTS, GROUPS, METRICS, WIDGET_TYPES, autoTitle, defaultConfig } from "./catalog";

interface Props {
  widget?: Widget;
  onSave: (type: WidgetType, config: WidgetConfig, title: string) => void;
  onClose: () => void;
}

/** Добавление или настройка виджета. */
export function WidgetDialog({ widget, onSave, onClose }: Props) {
  const [type, setType] = useState<WidgetType>(widget?.type ?? "breakdown");
  const [config, setConfig] = useState<WidgetConfig>(widget?.config ?? defaultConfig("breakdown"));
  const [title, setTitle] = useState(widget?.title ?? "");
  const [titleTouched, setTitleTouched] = useState(Boolean(widget));
  const shownTitle = titleTouched ? title : autoTitle(type, config);

  const set = (patch: Partial<WidgetConfig>) => setConfig((c) => ({ ...c, ...patch }));
  const changeType = (t: WidgetType) => {
    setType(t);
    setConfig(defaultConfig(t));
  };
  // Для тренда доступны только «воронка» и «количество»
  const metrics = type === "trend" ? METRICS.filter((m) => m.id !== "won_ytd") : METRICS;

  return (
    <ModalDialog title={widget ? "Настройка виджета" : "Новый виджет"} onClose={onClose} closeOnBackdrop className="card native-form-dialog">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(type, config, shownTitle.trim() || autoTitle(type, config));
        }}
      >

        {!widget && (
          <div className="field">
            <label htmlFor="widget-type">Тип</label>
            <select id="widget-type" className="select" value={type} onChange={(e) => changeType(e.target.value as WidgetType)}>
              {WIDGET_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {type !== "projects" && type !== "profit" && type !== "failures" && (
          <div className="field">
            <label htmlFor="widget-metric">Показатель</label>
            <select id="widget-metric" className="select" value={config.metric} onChange={(e) => set({ metric: e.target.value as KpiKey })}>
              {metrics.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {type === "breakdown" && (
          <div className="field">
            <label htmlFor="widget-group">Разбивка по</label>
            <select id="widget-group" className="select" value={config.group_by} onChange={(e) => set({ group_by: e.target.value as GroupBy })}>
              {GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {(type === "breakdown" || type === "trend") && (
          <div className="field">
            <label htmlFor="widget-chart">Вид диаграммы</label>
            <select id="widget-chart" className="select" value={config.chart} onChange={(e) => set({ chart: e.target.value as ChartKind })}>
              {CHARTS[type].map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {type === "trend" && (
          <div className="form-grid">
            <label className="field">Модель прогноза
              <select className="select" value={config.forecast_model ?? "linear"}
                onChange={(e) => set({ forecast_model: e.target.value as WidgetConfig["forecast_model"] })}>
                <option value="none">Без расчётов (только факт)</option>
                <option value="probability">С расчётом вероятности</option>
                <option value="linear">Линейная регрессия</option>
                <option value="exponential">Экспоненциальное сглаживание</option>
              </select>
            </label>
            <label className="field">Год
              <input className="input" type="number" min={1900} max={2200} required
                value={config.year ?? new Date().getFullYear()} onChange={(e) => set({ year: Number(e.target.value) })} />
            </label>
            <fieldset className="field"><legend>Месяцы</legend>
              <div className="check-options">{Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
                const selected = config.months ?? Array.from({ length: 12 }, (_, i) => i + 1);
                return <label key={month}><input type="checkbox" checked={selected.includes(month)}
                  disabled={selected.length === 1 && selected.includes(month)}
                  onChange={(e) => set({ months: e.target.checked ? [...selected, month].sort((a, b) => a - b) : selected.filter((m) => m !== month) })} />
                  {new Intl.DateTimeFormat("ru-RU", { month: "short" }).format(new Date(2026, month - 1, 1))}</label>;
              })}</div>
            </fieldset>
          </div>
        )}

        {(type === "projects" || type === "profit" || type === "failures") && (
          <div className="field">
            <label htmlFor="widget-limit">Сколько проектов показывать</label>
            <select id="widget-limit" className="select" value={config.limit} onChange={(e) => set({ limit: Number(e.target.value) })}>
              {[5, 8, 10, 15, 20].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="field">
          <label htmlFor="widget-title">Заголовок</label>
          <input id="widget-title"
            className="input"
            value={shownTitle}
            maxLength={200}
            onChange={(e) => {
              setTitleTouched(true);
              setTitle(e.target.value);
            }}
          />
        </div>

        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn primary">
            {widget ? "Применить" : "Добавить"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
