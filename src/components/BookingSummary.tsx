"use client";

import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Calendar,
  Clock,
  CreditCard,
  Plane,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  AIRPORTS,
  calculateFare,
  evaluateSchedule,
  getVehicleOption,
} from "@/data/shuttleConfig";
import { BookingState } from "@/types/booking";

interface BookingSummaryProps {
  booking: BookingState;
  stage: "schedules" | "checkout";
  isAuthenticated: boolean;
  canSubmit: boolean;
  onPrimaryAction: () => void;
}

export function BookingSummary({
  booking,
  stage,
  isAuthenticated,
  canSubmit,
  onPrimaryAction,
}: BookingSummaryProps) {
  const airport = AIRPORTS[booking.airport];
  const fare = calculateFare(booking);
  const totalPassengers = booking.adults + booking.minors + booking.infants;
  const totalBags =
    booking.luggage.personal +
    booking.luggage.carryOn +
    booking.luggage.checked +
    booking.luggage.oversized;

  const isRoundTrip = booking.tripMode === "round_trip";
  const returnDirection =
    booking.direction === "to_airport" ? "from_airport" : "to_airport";

  const scheduleEval = booking.shuttleTime
    ? evaluateSchedule(
        booking.airport,
        booking.direction,
        booking.shuttleTime,
        booking.flightTime
      )
    : null;

  const returnScheduleEval =
    isRoundTrip && booking.returnShuttleTime
      ? evaluateSchedule(
          booking.airport,
          returnDirection,
          booking.returnShuttleTime,
          booking.returnFlightTime
        )
      : null;

  const fromLabel =
    booking.direction === "to_airport" ? "San Miguel (SMA)" : airport.code;
  const toLabel =
    booking.direction === "to_airport" ? airport.code : "San Miguel (SMA)";

  const ctaLabel =
    stage === "schedules"
      ? "Continuar a equipaje y pago"
      : isAuthenticated
        ? "Confirmar reserva"
        : "Iniciar sesión y confirmar";

  const isDisabled =
    stage === "schedules"
      ? !booking.shuttleTime || (isRoundTrip && !booking.returnShuttleTime)
      : isAuthenticated && !canSubmit;

  return (
    <aside className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-6">
      <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {isRoundTrip ? "Viaje redondo" : "Resumen de tu viaje"}
          </p>
          <div className="mt-1 flex items-center gap-2 text-base font-bold text-ink">
            <span>{fromLabel}</span>
            {isRoundTrip ? (
              <ArrowLeftRight className="h-4 w-4 text-brand" />
            ) : (
              <ArrowRight className="h-4 w-4 text-brand" />
            )}
            <span>{toLabel}</span>
          </div>
        </div>
        <span className="shrink-0 rounded-md bg-brand-tint px-2.5 py-1 text-xs font-semibold text-brand">
          {booking.serviceType === "private" || !airport.supportsShared
            ? `Privado · ${getVehicleOption(booking.vehicleType).label}`
            : "Compartido"}
        </span>
      </div>

      <dl className="mt-4 space-y-3 text-xs">
        {/* Outbound leg */}
        <div className="flex items-center justify-between">
          <dt className="inline-flex items-center gap-2 text-ink-muted">
            <Calendar className="h-3.5 w-3.5" />
            {isRoundTrip ? "Ida" : "Fecha"}
          </dt>
          <dd className="font-semibold text-ink tabular-nums">
            {booking.travelDate || "—"}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="inline-flex items-center gap-2 text-ink-muted">
            <Clock className="h-3.5 w-3.5" />
            {isRoundTrip ? "Horario ida" : "Horario"}
          </dt>
          <dd className="font-semibold text-ink tabular-nums">
            {booking.shuttleTime
              ? `${booking.shuttleTime} → ${scheduleEval?.estimatedArrival}`
              : "Por elegir"}
          </dd>
        </div>

        {/* Return leg */}
        {isRoundTrip && (
          <>
            <div className="flex items-center justify-between border-t border-border pt-2.5">
              <dt className="inline-flex items-center gap-2 text-ink-muted">
                <Calendar className="h-3.5 w-3.5 text-brand" />
                Regreso
              </dt>
              <dd className="font-semibold text-ink tabular-nums">
                {booking.returnDate || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="inline-flex items-center gap-2 text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-brand" />
                Horario regreso
              </dt>
              <dd className="font-semibold text-ink tabular-nums">
                {booking.returnShuttleTime
                  ? `${booking.returnShuttleTime} → ${returnScheduleEval?.estimatedArrival}`
                  : "Por elegir"}
              </dd>
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-border pt-2.5">
          <dt className="inline-flex items-center gap-2 text-ink-muted">
            <Plane className="h-3.5 w-3.5" />
            {isRoundTrip ? "Vuelos" : "Vuelo"}
          </dt>
          <dd className="max-w-[170px] truncate font-semibold text-ink">
            {booking.flightNumber
              ? `${booking.flightNumber}${isRoundTrip && booking.returnFlightNumber ? ` / ${booking.returnFlightNumber}` : ` · ${booking.flightTime}`}`
              : booking.flightTime || "—"}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="inline-flex items-center gap-2 text-ink-muted">
            <Users className="h-3.5 w-3.5" />
            Pasajeros · Equipaje
          </dt>
          <dd className="font-semibold text-ink tabular-nums">
            {totalPassengers} pax · {totalBags} pzas
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="inline-flex items-center gap-2 text-ink-muted">
            {booking.paymentMethod === "card" ? (
              <CreditCard className="h-3.5 w-3.5" />
            ) : (
              <Banknote className="h-3.5 w-3.5" />
            )}
            Pago
          </dt>
          <dd className="font-semibold text-ink">
            {booking.paymentMethod === "card" ? "Tarjeta" : "Efectivo"}
          </dd>
        </div>
      </dl>

      {/* Price breakdown */}
      <div className="mt-5 rounded-xl border border-border bg-canvas p-4">
        <div className="flex justify-between text-xs text-ink-secondary">
          <span>{isRoundTrip ? "Tarifa ida y vuelta" : "Tarifa del traslado"}</span>
          <span className="font-semibold text-ink tabular-nums">
            ${fare.baseUsd} USD
          </span>
        </div>
        {fare.luggageExtraUsd > 0 && (
          <div className="mt-1.5 flex justify-between text-xs text-ink-secondary">
            <span>Equipaje especial</span>
            <span className="font-semibold text-ink tabular-nums">
              +${fare.luggageExtraUsd} USD
            </span>
          </div>
        )}
        <p className="mt-2 text-[11px] text-ink-muted">{fare.note}</p>

        <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="text-2xl font-bold tracking-tight text-ink tabular-nums">
            ${fare.totalUsd}{" "}
            <span className="text-xs font-medium text-ink-muted">USD</span>
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={isDisabled}
        onClick={onPrimaryAction}
        className="mt-4 h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        {ctaLabel}
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-success" />
        <span>Recogida puerta a puerta · Monitoreo de vuelo</span>
      </p>
    </aside>
  );
}
