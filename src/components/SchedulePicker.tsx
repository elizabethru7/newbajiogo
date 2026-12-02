"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Clock,
  PlaneLanding,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  AIRPORTS,
  calculateFare,
  evaluateSchedule,
  formatDuration,
  getBestShuttleSlot,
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
  const sharedFare = config.supportsShared
    ? calculateFare({ ...booking, serviceType: "shared" })
    : null;
  const privateFare = calculateFare({ ...booking, serviceType: "private" });

  // ==========================================================
  // CASE B: FROM AIRPORT -> SAN MIGUEL (KEEPS EXACT TYPED TIME)
  // ==========================================================
  if (booking.direction === "from_airport") {
    const exactTime = booking.flightTime || "12:00";
    const arrivalSma = minutesToTime(
      timeToMinutes(exactTime) + config.durationMinutes
    );

    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-brand/25 bg-brand-tint p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
              <PlaneLanding className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-brand">
                Recogida programada a la llegada de tu vuelo ({exactTime})
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Respetamos tu hora de llegada en <strong>{config.code}</strong>{" "}
                y monitoreamos tu vuelo en tiempo real para recibirte al
                aterrizar.
              </p>
            </div>
          </div>
        </div>

        <article className="rounded-2xl border border-brand bg-surface p-5 ring-1 ring-brand/15">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Route & Exact Landing Time */}
            <div className="flex flex-1 items-center gap-4 sm:gap-6">
              <div>
                <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {exactTime}
                </p>
                <p className="text-xs font-medium text-ink-muted">
                  {config.code} · Llegada vuelo
                </p>
              </div>

              <div className="flex flex-1 flex-col items-center sm:max-w-[180px]">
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
                <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {arrivalSma.formatted}
                  {arrivalSma.nextDay && (
                    <span className="ml-1 text-xs font-semibold text-ink-muted">
                      +1d
                    </span>
                  )}
                </p>
                <p className="text-xs font-medium text-ink-muted">
                  San Miguel (SMA)
                </p>
              </div>
            </div>

            {/* Service Options (Shared & Private) */}
            <div className="flex flex-col gap-2.5 border-t border-border pt-4 sm:flex-row lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              {config.supportsShared && sharedFare && (
                <button
                  type="button"
                  onClick={() => onSelectOption(exactTime, "shared")}
                  className={`flex min-w-[148px] flex-col justify-between rounded-xl border px-4 py-3 text-left transition-colors duration-150 ${
                    booking.serviceType === "shared"
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-surface text-ink hover:border-brand hover:bg-brand-tint"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Compartido
                    </span>
                    {booking.serviceType === "shared" && (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <p className="mt-2 text-xl font-bold tabular-nums">
                    ${sharedFare.totalUsd}{" "}
                    <span
                      className={`text-xs font-medium ${
                        booking.serviceType === "shared"
                          ? "text-white/75"
                          : "text-ink-muted"
                      }`}
                    >
                      USD
                    </span>
                  </p>
                </button>
              )}

              <button
                type="button"
                onClick={() => onSelectOption(exactTime, "private")}
                className={`flex min-w-[148px] flex-col justify-between rounded-xl border px-4 py-3 text-left transition-colors duration-150 ${
                  booking.serviceType === "private" || !config.supportsShared
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-surface text-ink hover:border-brand hover:bg-brand-tint"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Car className="h-3.5 w-3.5" />
                    Privado
                  </span>
                  {(booking.serviceType === "private" ||
                    !config.supportsShared) && <Check className="h-3.5 w-3.5" />}
                </div>
                <p className="mt-2 text-xl font-bold tabular-nums">
                  ${privateFare.totalUsd}{" "}
                  <span
                    className={`text-xs font-medium ${
                      booking.serviceType === "private" ||
                      !config.supportsShared
                        ? "text-white/75"
                        : "text-ink-muted"
                    }`}
                  >
                    USD
                  </span>
                </p>
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle2 className="h-4 w-4" />
              Monitoreo de vuelo incluido sin costo adicional
            </span>
            <button
              type="button"
              onClick={onProceed}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
            >
              <span>Continuar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </article>
      </div>
    );
  }

  // ==========================================================
  // CASE A: SAN MIGUEL -> AIRPORT (FIXED DEPARTURES + SMART RECOMMENDATION)
  // ==========================================================
  const evaluation = booking.shuttleTime
    ? evaluateSchedule(
        booking.airport,
        booking.direction,
        booking.shuttleTime,
        booking.flightTime
      )
    : null;
  const requiredHours = config.requiredBufferMinutes / 60;
  const bestSlot = getBestShuttleSlot(booking.airport, booking.flightTime);
  const bestArrival = bestSlot
    ? minutesToTime(timeToMinutes(bestSlot) + config.durationMinutes)
    : null;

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
      {/* Smart Automatic Recommendation Card for Going to Airport */}
      {bestSlot && bestArrival ? (
        <div className="flex flex-col gap-3 rounded-xl border border-brand/25 bg-brand-tint p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-bold text-brand">
                Salida recomendada para tu vuelo de las {booking.flightTime}:{" "}
                <span className="tabular-nums">{bestSlot}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                Saliendo a las <strong>{bestSlot}</strong> llegarás aprox. a las{" "}
                <strong>{bestArrival.formatted}</strong> a {config.code},
                cumpliendo el mínimo de <strong>{requiredHours} horas</strong>{" "}
                antes de tu vuelo.
              </p>
            </div>
          </div>

          {booking.shuttleTime !== bestSlot && (
            <button
              type="button"
              onClick={() => onSelectOption(bestSlot, booking.serviceType)}
              className="h-9 shrink-0 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
            >
              Usar {bestSlot}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-warn-border bg-warn-bg p-4 text-warn sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">
                Tu vuelo ({booking.flightTime}) es muy temprano para las salidas
                compartidas
              </p>
              <p className="mt-0.5 text-xs">
                Para llegar {requiredHours} h antes a {config.code}, te
                recomendamos reservar un Traslado Privado con horario a la
                medida.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Alert if user explicitly picks a tight or risky slot */}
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
            Salidas programadas ({visibleSlots.length})
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
            <Clock className="h-3.5 w-3.5 text-brand" />
            Mínimo {requiredHours} h antes en {config.code}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Scheduled Departures List */}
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
            const isRecommended = slot === bestSlot;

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
                          SMA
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
                          {config.code}
                        </p>
                      </div>
                    </div>

                    {/* Status Feedback */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isRecommended && (
                        <span className="rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                          Recomendado
                        </span>
                      )}
                      {evalData.level === "optimal" && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-success-border bg-success-bg px-2.5 py-0.5 text-[11px] font-semibold text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {evalData.minutesBeforeFlight !== null
                            ? `Llegas ${formatDuration(evalData.minutesBeforeFlight)} antes`
                            : "Disponible"}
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

                  {/* Right: All Service Options (Shared & Private) */}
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
