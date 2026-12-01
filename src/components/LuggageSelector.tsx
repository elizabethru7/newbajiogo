"use client";

import {
  Backpack,
  Briefcase,
  Car,
  Luggage,
  Minus,
  Package,
  Plus,
} from "lucide-react";
import {
  LUGGAGE_OPTIONS,
  evaluateLuggageRecommendation,
} from "@/data/shuttleConfig";
import { LuggageCounts, LuggageKey, ServiceType } from "@/types/booking";

interface LuggageSelectorProps {
  luggage: LuggageCounts;
  totalPassengers: number;
  serviceType: ServiceType;
  onChange: (next: LuggageCounts) => void;
  onSwitchToPrivate: () => void;
}

const ICONS: Record<
  LuggageKey,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  personal: Backpack,
  carryOn: Briefcase,
  checked: Luggage,
  oversized: Package,
};

const SPECS: Record<LuggageKey, string> = {
  personal: "Incluido",
  carryOn: "Hasta 10 kg",
  checked: "Hasta 23 kg",
  oversized: "+$15 USD",
};

export function LuggageSelector({
  luggage,
  totalPassengers,
  serviceType,
  onChange,
  onSwitchToPrivate,
}: LuggageSelectorProps) {
  const recommendation = evaluateLuggageRecommendation(
    luggage,
    totalPassengers,
    serviceType
  );

  function updateCount(key: LuggageKey, delta: number) {
    const nextValue = Math.max(0, Math.min(12, luggage[key] + delta));
    onChange({ ...luggage, [key]: nextValue });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LUGGAGE_OPTIONS.map((item) => {
          const Icon = ICONS[item.key];
          const count = luggage[item.key];
          const isActive = count > 0;

          return (
            <div
              key={item.key}
              className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition-colors duration-150 ${
                isActive
                  ? "border-brand/35 bg-brand-tint/60"
                  : "border-border bg-surface hover:border-border-hover hover:bg-surface-hover"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
                    isActive
                      ? "bg-brand text-white"
                      : "bg-canvas text-ink-secondary"
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-semibold text-ink">
                      {item.label}
                    </p>
                    <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                      {SPECS[item.key]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCount(item.key, -1)}
                  disabled={count === 0}
                  aria-label={`Quitar ${item.label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-semibold text-ink tabular-nums">
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => updateCount(item.key, 1)}
                  aria-label={`Agregar ${item.label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand bg-brand text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {recommendation.shouldRecommendPrivate && (
        <div className="flex flex-col gap-3 rounded-xl border border-brand/25 bg-brand-tint p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
              <Car className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-brand">
                Recomendamos Traslado Privado (SUV / Van)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                {recommendation.reason}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToPrivate}
            className="h-10 shrink-0 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
          >
            Cambiar a Privado
          </button>
        </div>
      )}
    </div>
  );
}
