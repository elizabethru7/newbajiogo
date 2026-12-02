"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface DatePickerProps {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
}

const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const MONTHS_SHORT_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const DAYS_SHORT_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const WEEKDAYS_HEADER = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDisplayDateEs(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return "Elegir fecha";
  const dayName = DAYS_SHORT_ES[date.getDay()];
  const dayNum = date.getDate();
  const monthShort = MONTHS_SHORT_ES[date.getMonth()];
  return `${dayName}, ${dayNum} ${monthShort}`;
}

export function DatePicker({
  label = "Fecha",
  value,
  onChange,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);

  const [viewYear, setViewYear] = useState<number>(
    () => selectedDate?.getFullYear() ?? 2026
  );
  const [viewMonth, setViewMonth] = useState<number>(
    () => selectedDate?.getMonth() ?? 0
  );

  // Compute current date only on client after mount (Next.js 16 Cache Components safe)
  useEffect(() => {
    const now = new Date();
    const cleanToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    setToday(cleanToday);
    if (!selectedDate) {
      setViewYear(cleanToday.getFullYear());
      setViewMonth(cleanToday.getMonth());
    }
  }, [selectedDate]);

  const todayIso = useMemo(() => (today ? toIsoDate(today) : ""), [today]);

  const tomorrowIso = useMemo(() => {
    if (!today) return "";
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    return toIsoDate(t);
  }, [today]);

  useEffect(() => {
    if (open) {
      const target = selectedDate ?? today;
      if (target) {
        setViewYear(target.getFullYear());
        setViewMonth(target.getMonth());
      }
    }
  }, [open, selectedDate, today]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const canGoPrevMonth = today
    ? viewYear > today.getFullYear() ||
      (viewYear === today.getFullYear() && viewMonth > today.getMonth())
    : true;

  function prevMonth() {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    // Monday = 0 ... Sunday = 6
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(viewYear, viewMonth, day));
    }
    return cells;
  }, [viewYear, viewMonth]);

  function handleSelect(iso: string) {
    if (!iso) return;
    onChange(iso);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
          open
            ? "border-brand bg-surface ring-2 ring-brand/12"
            : "border-border bg-canvas hover:border-border-hover"
        }`}
      >
        <Calendar className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-ink-muted">{label}</p>
          <p className="truncate text-sm font-semibold text-ink tabular-nums">
            {formatDisplayDateEs(value)}
          </p>
        </div>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Seleccionar fecha de viaje"
          className="absolute left-0 top-[calc(100%+6px)] z-40 w-[308px] rounded-2xl border border-border bg-surface p-4 shadow-xl sm:left-auto sm:right-0 lg:left-0 lg:right-auto"
        >
          {/* Quick Shortcuts */}
          {todayIso && (
            <div className="mb-3.5 flex items-center gap-2 border-b border-border pb-3">
              <button
                type="button"
                onClick={() => handleSelect(todayIso)}
                className={`h-7 rounded-lg px-2.5 text-xs font-semibold transition-colors duration-150 ${
                  value === todayIso
                    ? "bg-brand text-white"
                    : "border border-border bg-canvas text-ink-secondary hover:border-border-hover hover:text-ink"
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => handleSelect(tomorrowIso)}
                className={`h-7 rounded-lg px-2.5 text-xs font-semibold transition-colors duration-150 ${
                  value === tomorrowIso
                    ? "bg-brand text-white"
                    : "border border-border bg-canvas text-ink-secondary hover:border-border-hover hover:text-ink"
                }`}
              >
                Mañana
              </button>
            </div>
          )}

          {/* Month & Year Navigation */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              disabled={!canGoPrevMonth}
              aria-label="Mes anterior"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <p className="text-sm font-bold text-ink">
              {MONTHS_ES[viewMonth]} {viewYear}
            </p>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="Mes siguiente"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAYS_HEADER.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-semibold text-ink-muted"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`blank-${idx}`} className="h-9 w-9" />;
              }
              const iso = toIsoDate(cell);
              const isPast = today ? cell < today : false;
              const isToday = iso === todayIso;
              const isSelected = iso === value;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleSelect(iso)}
                  aria-label={`${cell.getDate()} de ${MONTHS_ES[cell.getMonth()]} de ${cell.getFullYear()}`}
                  aria-pressed={isSelected}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-colors duration-150 ${
                    isSelected
                      ? "bg-brand text-white"
                      : isPast
                        ? "cursor-not-allowed text-slate-300"
                        : isToday
                          ? "bg-brand-tint text-brand ring-1 ring-brand/30 hover:bg-brand-tint-hover"
                          : "text-ink hover:bg-brand-tint hover:text-brand"
                  }`}
                >
                  {cell.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
