"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  AIRPORTS,
  calculateFare,
  evaluateSchedule,
  formatDuration,
  minutesToTime,
  timeToMinutes,
} from "@/data/shuttleConfig";
import { BookingState, ServiceType } from "@/types/booking";

interface SchedulePickerProps {
  booking: BookingState;
  onSelectOption: (slot: string, serviceType: ServiceType) => void;
  onProceed: () => void;
}

export function SchedulePicker({
  booking,
  onSelectOption,
  onProceed,
}: SchedulePickerProps) {
  const [onlySafe, setOnlySafe] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<
    "all" | "shared" | "private"
  >("all");

  const config = AIRPORTS[booking.airport];
  const evaluation = booking.shuttleTime
    ? evaluateSchedule(
        booking.airport,
        booking.direction,
        booking.shuttleTime,
        booking.flightTime
      )
    : null;
  const requiredHours = config.requiredBufferMinutes / 60;

  const fromTag = booking.direction === "to_airport" ? "SMA" : config.code;
  const toTag = booking.direction === "to_airport" ? config.code : "SMA";

  const sharedFare = config.supportsShared
    ? calculateFare({ ...booking, serviceType: "shared" })
    : null;
  const privateFare = calculateFare({ ...booking, serviceType: "private" });

  const evaluatedSlots = config.scheduleSlots.map((slot) => ({
    slot,
    arrival: minutesToTime(timeToMinutes(slot) + config.durationMinutes),
    evalData: evaluateSchedule(
      booking.airport,
      booking.direction,
      slot,
      booking.flightTime
    ),
  }));

  const visibleSlots = onlySafe
    ? evaluatedSlots.filter((item) => item.evalData.level === "optimal")
    : evaluatedSlots;

  const showShared =
    config.supportsShared &&
    (serviceFilter === "all" || serviceFilter === "shared");
  const showPrivate =
    serviceFilter === "all" ||
    serviceFilter === "private" ||
    !config.supportsShared;

  return (
    <div className="space-y-4">
      {/* Contextual Alert if chosen time is tight or risky */}
      {evaluation &&
        (evaluation.level === "warning" || evaluation.level === "critical") && (
          <div
            role="alert"
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
              evaluation.level === "critical"
                ? "border-danger-border bg-danger-bg text-danger"
                : "border-warn-border bg-warn-bg text-warn"
            }`}
          >
            <div className="flex items-start gap-3">
              {evaluation.level === "critical" ? (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              )}
              <div>
                <p className="text-sm font-semibold">{evaluation.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  {evaluation.message}
                </p>
              </div>
            </div>
            {evaluation.recommendedSlot &&
              evaluation.recommendedSlot !== booking.shuttleTime && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectOption(
                      evaluation.recommendedSlot!,
                      booking.serviceType
                    )
                  }
                  className="h-9 shrink-0 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
                >
                  Cambiar a {evaluation.recommendedSlot}
                </button>
              )}
          </div>
        )}

      {/* Toolbar: Route count, Service Filter & Safe Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-ink">
            Opciones disponibles ({visibleSlots.length} horarios)
          </h2>
          {booking.direction === "to_airport" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
              <Clock className="h-3.5 w-3.5 text-brand" />
              Mínimo {requiredHours} h antes en {config.code}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Service filter (All / Shared / Private) */}
          {config.supportsShared && (
            <div
              role="group"
              aria-label="Filtrar modalidad"
              className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs font-semibold"
            >
              {(
                [
                  { id: "all", label: "Todas" },
                  { id: "shared", label: "Compartido" },
                  { id: "private", label: "Privado" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setServiceFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1.5 transition-colors duration-150 ${
                    serviceFilter === tab.id
                      ? "bg-brand text-white"
                      : "text-ink-secondary hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Safe time filter */}
          <div
            role="group"
            aria-label="Filtrar horarios"
            className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setOnlySafe(false)}
              className={`rounded-md px-2.5 py-1.5 transition-colors duration-150 ${
                !onlySafe
                  ? "bg-brand text-white"
                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setOnlySafe(true)}
              className={`rounded-md px-2.5 py-1.5 transition-colors duration-150 ${
                onlySafe
                  ? "bg-brand text-white"
                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
              }`}
            >
              Solo seguros
            </button>
          </div>
        </div>
      </div>

      {/* Empty state if filter hides all */}
      {visibleSlots.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-sm font-semibold text-ink">
            No hay salidas que cumplan el margen de {requiredHours} h para la
            hora de vuelo ingresada.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Ajusta la hora de tu vuelo o revisa todos los horarios disponibles.
          </p>
          <button
            type="button"
            onClick={() => setOnlySafe(false)}
            className="mt-4 h-9 rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas"
          >
            Mostrar todos los horarios
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleSlots.map(({ slot, arrival, evalData }) => {
            const isSlotSelected = booking.shuttleTime === slot;
            const isIdeal =
              evalData.level === "optimal" &&
              evalData.minutesBeforeFlight !== null &&
              evalData.minutesBeforeFlight >= config.requiredBufferMinutes &&
              evalData.minutesBeforeFlight <= config.requiredBufferMinutes + 95;

            return (
              <article
                key={slot}
                className={`rounded-xl border p-4 transition-colors duration-150 sm:p-5 ${
                  isSlotSelected
                    ? "border-brand bg-brand-tint/45 ring-1 ring-brand"
                    : "border-border bg-surface hover:border-border-hover"
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left: Times & Status */}
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div>
                        <p className="text-xl font-bold tracking-tight text-ink tabular-nums">
                          {slot}
                        </p>
                        <p className="text-xs font-medium text-ink-muted">
                          {fromTag}
                        </p>
                      </div>

                      <div className="flex flex-1 flex-col items-center sm:max-w-[165px]">
                        <span className="text-[11px] font-medium text-ink-muted">
                          {formatDuration(config.durationMinutes)}
                        </span>
                        <div className="my-1.5 flex w-full items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full border-2 border-brand bg-surface" />
                          <span className="h-px flex-1 bg-border-hover" />
                          <span className="h-2 w-2 rounded-full bg-brand" />
                        </div>
                        <span className="text-[11px] text-ink-muted">
                          Puerta a puerta
                        </span>
                      </div>

                      <div>
                        <p className="text-xl font-bold tracking-tight text-ink tabular-nums">
                          {arrival.formatted}
                          {arrival.nextDay && (
                            <span className="ml-1 text-xs font-semibold text-ink-muted">
                              +1d
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-medium text-ink-muted">
                          {toTag}
                        </p>
                      </div>
                    </div>

                    {/* Status Feedback */}
                    <div className="flex flex-wrap items-center gap-2">
                      {evalData.level === "optimal" && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-success-border bg-success-bg px-2.5 py-0.5 text-[11px] font-semibold text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {evalData.minutesBeforeFlight !== null
                            ? booking.direction === "to_airport"
                              ? `Llegas ${formatDuration(evalData.minutesBeforeFlight)} antes`
                              : `${formatDuration(evalData.minutesBeforeFlight)} tras aterrizar`
                            : "Disponible"}
                        </span>
                      )}
                      {isIdeal && (
                        <span className="rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                          Óptimo
                        </span>
                      )}
                      {evalData.level === "warning" && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-warn-border bg-warn-bg px-2.5 py-0.5 text-[11px] font-semibold text-warn">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Muy justo (menos de {requiredHours} h)
                        </span>
                      )}
                      {evalData.level === "critical" && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-danger-border bg-danger-bg px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Demasiado tarde para tu vuelo
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: All Service Options (Shared & Private) side by side */}
                  <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-stretch lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    {showShared && sharedFare && (
                      <button
                        type="button"
                        onClick={() => onSelectOption(slot, "shared")}
                        className={`flex min-w-[142px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                          isSlotSelected && booking.serviceType === "shared"
                            ? "border-brand bg-brand text-white"
                            : "border-border bg-surface text-ink hover:border-brand hover:bg-brand-tint"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            Compartido
                          </span>
                          {isSlotSelected &&
                            booking.serviceType === "shared" && (
                              <Check className="h-3.5 w-3.5" />
                            )}
                        </div>
                        <p className="mt-1.5 text-lg font-bold tabular-nums">
                          ${sharedFare.totalUsd}{" "}
                          <span
                            className={`text-[11px] font-medium ${
                              isSlotSelected && booking.serviceType === "shared"
                                ? "text-white/75"
                                : "text-ink-muted"
                            }`}
                          >
                            USD
                          </span>
                        </p>
                      </button>
                    )}

                    {showPrivate && (
                      <button
                        type="button"
                        onClick={() => onSelectOption(slot, "private")}
                        className={`flex min-w-[142px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                          isSlotSelected &&
                          (booking.serviceType === "private" ||
                            !config.supportsShared)
                            ? "border-brand bg-brand text-white"
                            : "border-border bg-surface text-ink hover:border-brand hover:bg-brand-tint"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Car className="h-3.5 w-3.5" />
                            Privado
                          </span>
                          {isSlotSelected &&
                            (booking.serviceType === "private" ||
                              !config.supportsShared) && (
                              <Check className="h-3.5 w-3.5" />
                            )}
                        </div>
                        <p className="mt-1.5 text-lg font-bold tabular-nums">
                          ${privateFare.totalUsd}{" "}
                          <span
                            className={`text-[11px] font-medium ${
                              isSlotSelected &&
                              (booking.serviceType === "private" ||
                                !config.supportsShared)
                                ? "text-white/75"
                                : "text-ink-muted"
                            }`}
                          >
                            USD
                          </span>
                        </p>
                      </button>
                    )}
                  </div>
                </div>

                {/* Continue row when this schedule is active */}
                {isSlotSelected && (
                  <div className="mt-3.5 flex items-center justify-between border-t border-brand/15 pt-3">
                    <span className="text-xs font-medium text-ink-secondary">
                      Seleccionado:{" "}
                      <strong className="text-ink">
                        {slot} ·{" "}
                        {booking.serviceType === "private"
                          ? "Traslado Privado"
                          : "Shuttle Compartido"}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={onProceed}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
                    >
                      <span>Continuar</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
