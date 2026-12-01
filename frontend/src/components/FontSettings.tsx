"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "rt-font-settings";

export const FONT_SCALES = [
  { id: "90", name: "Мелкий", zoom: 0.9 },
  { id: "100", name: "Обычный", zoom: 1 },
  { id: "115", name: "Крупный", zoom: 1.15 },
  { id: "130", name: "Очень крупный", zoom: 1.3 },
] as const;

const DEFAULT_SCALE = "100";

function read(): string {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SCALE;
    const saved = JSON.parse(raw);
    return typeof saved?.scale === "string" ? saved.scale : DEFAULT_SCALE;
  } catch {
    return DEFAULT_SCALE;
  }
}

function apply(scaleId: string) {
  const scale = FONT_SCALES.find((s) => s.id === scaleId) ?? FONT_SCALES[1];
  const root = document.documentElement;
  // zoom меняет все размеры интерфейса пропорционально, включая жёстко заданные в пикселях.
  root.style.setProperty("--ui-scale", String(scale.zoom));
  root.style.setProperty("zoom", scale.zoom === 1 ? "" : String(scale.zoom));
}

/** Применяет сохранённый размер на любой странице, включая вход. */
export function FontSettingsApplier() {
  useEffect(() => apply(read()), []);
  return null;
}

/** Выбор размера текста; хранится в браузере пользователя. */
export function FontSettings() {
  const [scale, setScale] = useState(DEFAULT_SCALE);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => setScale(read()), []);
  const keepVisible = () => {
    requestAnimationFrame(() => {
      const container = detailsRef.current?.closest(".user") ?? detailsRef.current;
      container?.scrollIntoView({ block: "nearest" });
    });
  };
  const update = (nextScale: string) => {
    setScale(nextScale);
    apply(nextScale);
    window.dispatchEvent(new Event("resize"));
    keepVisible();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ scale: nextScale }));
    } catch {
      /* без хранилища настройка действует до перезагрузки */
    }
  };
  return (
    <details
      ref={detailsRef}
      className="font-settings-toggle"
      onToggle={(e) => {
        if (e.currentTarget.open) keepVisible();
      }}
    >
      <summary>Размер текста</summary>
      <div className="font-settings">
        <label>
          Размер
          <select className="input" value={scale} onChange={(e) => update(e.target.value)}>
            {FONT_SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      </div>
    </details>
  );
}
