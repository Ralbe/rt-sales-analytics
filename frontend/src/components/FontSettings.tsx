"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "rt-font-settings";
export const FONT_CHANGED_EVENT = "rt-font-changed";

export const FONT_FAMILIES = [
  { id: "brand", name: "Фирменный (по умолчанию)", css: '"Rostelecom Basis", Arial, "Liberation Sans", sans-serif', face: "" },
  { id: "inter", name: "Inter", css: '"Inter Variable", Arial, sans-serif', face: "Inter Variable" },
  { id: "manrope", name: "Manrope", css: '"Manrope Variable", Arial, sans-serif', face: "Manrope Variable" },
  { id: "golos-text", name: "Golos Text", css: '"Golos Text Variable", Arial, sans-serif', face: "Golos Text Variable" },
  { id: "source-serif-4", name: "Source Serif 4", css: '"Source Serif 4 Variable", Georgia, serif', face: "Source Serif 4 Variable" },
] as const;
const LEGACY_ARIAL = { id: "arial", name: "Arial (ранее выбранный)", css: 'Arial, "Liberation Sans", Helvetica, sans-serif', face: "" };

export const FONT_SCALES = [
  { id: "90", name: "Мелкий", zoom: 0.9 },
  { id: "100", name: "Обычный", zoom: 1 },
  { id: "115", name: "Крупный", zoom: 1.15 },
  { id: "130", name: "Очень крупный", zoom: 1.3 },
] as const;

type Settings = { family: string; scale: string };
const DEFAULTS: Settings = { family: "brand", scale: "100" };
let fontRequest = 0;

function read(): Settings {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    const family = FONT_FAMILIES.some((f) => f.id === saved?.family) || saved?.family === "arial" ? saved.family : DEFAULTS.family;
    const scale = FONT_SCALES.some((s) => s.id === saved?.scale) ? saved.scale : DEFAULTS.scale;
    return { family, scale };
  } catch {
    return DEFAULTS;
  }
}

function applyScale(scaleId: string) {
  const scale = FONT_SCALES.find((s) => s.id === scaleId) ?? FONT_SCALES[1];
  const root = document.documentElement;
  root.style.setProperty("--ui-scale", String(scale.zoom));
  root.style.setProperty("zoom", scale.zoom === 1 ? "" : String(scale.zoom));
}

async function applyFont(familyId: string) {
  const request = ++fontRequest;
  const family = familyId === "arial" ? LEGACY_ARIAL : FONT_FAMILIES.find((f) => f.id === familyId) ?? FONT_FAMILIES[0];
  if (family.face) {
    try {
      // Загружаем кириллицу и латиницу перед обновлением canvas и SVG.
      await document.fonts.load(`400 14px "${family.face}"`, "АаЯяABCxyz");
    } catch {
      // Браузер покажет запасной шрифт, если файл недоступен.
    }
  }
  if (request !== fontRequest) return;
  document.documentElement.style.setProperty("--font", family.css);
  document.documentElement.dataset.font = family.id;
  window.dispatchEvent(new Event(FONT_CHANGED_EVENT));
}

/** Применяет сохранённые настройки на любой странице, включая вход. */
export function FontSettingsApplier() {
  useEffect(() => {
    const settings = read();
    applyScale(settings.scale);
    void applyFont(settings.family);
  }, []);
  return null;
}

export function FontSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => setSettings(read()), []);
  const keepVisible = () => {
    requestAnimationFrame(() => {
      const container = detailsRef.current?.closest(".user") ?? detailsRef.current;
      container?.scrollIntoView({ block: "nearest" });
    });
  };
  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (patch.family !== undefined) void applyFont(next.family);
    if (patch.scale !== undefined) {
      applyScale(next.scale);
      window.dispatchEvent(new Event("resize"));
    }
    keepVisible();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* без хранилища настройка действует до перезагрузки */
    }
  };
  return (
    <details ref={detailsRef} className="font-settings-toggle" onToggle={(e) => { if (e.currentTarget.open) keepVisible(); }}>
      <summary>Шрифт и размер текста</summary>
      <div className="font-settings">
        <label>
          Шрифт
          <select className="input" value={settings.family} onChange={(e) => update({ family: e.target.value })}>
            {settings.family === "arial" && <option value="arial">{LEGACY_ARIAL.name}</option>}
            {FONT_FAMILIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </label>
        <label>
          Размер
          <select className="input" value={settings.scale} onChange={(e) => update({ scale: e.target.value })}>
            {FONT_SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      </div>
    </details>
  );
}
