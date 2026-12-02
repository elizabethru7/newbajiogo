"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface TimePickerProps {
  label: string;
  value: string; // HH:MM (24h)
  onChange: (time: string) => void;
}

/**
 * Parses natural user inputs like:
 * "14:30", "1430", "2:30 pm", "230pm", "9:15 am", "9", "08:05"
 */
function parseFlexibleTime(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  const isPm = /\bpm\b|p\.?\s*m\.?/.test(cleaned);
  const isAm = /\bam\b|a\.?\s*m\.?/.test(cleaned);
  const digitsOnly = cleaned.replace(/[^0-9:]/g, "");

  let h = 0;
  let m = 0;

  if (digitsOnly.includes(":")) {
    const [hStr, mStr] = digitsOnly.split(":");
    if (!hStr) return null;
    h = Number(hStr);
    m = mStr ? Number(mStr.slice(0, 2)) : 0;
  } else if (digitsOnly.length <= 2) {
    h = Number(digitsOnly);
    m = 0;
  } else if (digitsOnly.length === 3) {
    h = Number(digitsOnly.slice(0, 1));
    m = Number(digitsOnly.slice(1, 3));
  } else {
    h = Number(digitsOnly.slice(0, 2));
    m = Number(digitsOnly.slice(2, 4));
  }

  if (Number.isNaN(h) || Number.isNaN(m) || m < 0 || m > 59) return null;

  if (isPm && h < 12) h += 12;
  if (isAm && h === 12) h = 0;
  if (h < 0 || h > 23) return null;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function getAmPmTag(hhmm: string): string {
  if (!hhmm || !hhmm.includes(":")) return "";
  const h = Number(hhmm.split(":")[0]);
  if (Number.isNaN(h)) return "";
  return h >= 12 ? "PM" : "AM";
}

export function TimePicker({ label, value, onChange }: TimePickerProps) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  function commitDraft() {
    const parsed = parseFlexibleTime(draft);
    if (parsed) {
      onChange(parsed);
      setDraft(parsed);
    } else {
      setDraft(value);
    }
  }

  const periodTag = getAmPmTag(value);

  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors duration-150 ${
        focused
          ? "border-brand bg-surface ring-2 ring-brand/12"
          : "border-border bg-canvas hover:border-border-hover"
      }`}
    >
      <Clock className="h-4 w-4 shrink-0 text-brand" />
      <div className="min-w-0 flex-1">
        <label className="block truncate text-[11px] font-medium text-ink-muted">
          {label}
        </label>
        <input
          type="text"
          inputMode="text"
          value={draft}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const parsed = parseFlexibleTime(next);
            if (parsed && next.length >= 4) {
              onChange(parsed);
            }
          }}
          onBlur={() => {
            setFocused(false);
            commitDraft();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              commitDraft();
            }
          }}
          placeholder="Ej. 14:30"
          aria-label={label}
          className="w-full bg-transparent text-sm font-semibold text-ink outline-none tabular-nums placeholder:font-normal placeholder:text-ink-muted"
        />
      </div>
      {periodTag && (
        <span className="shrink-0 rounded bg-brand-tint px-1.5 py-0.5 text-[10px] font-bold text-brand">
          {periodTag}
        </span>
      )}
    </div>
  );
}
