"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { BookingSummary } from "@/components/BookingSummary";
import { DatePicker } from "@/components/DatePicker";
import { LocationAutocomplete } from "@/components/LocationAutocomplete";
import { LuggageSelector } from "@/components/LuggageSelector";
import { Navbar } from "@/components/Navbar";
import { SchedulePicker } from "@/components/SchedulePicker";
import { TimePicker } from "@/components/TimePicker";
import { VehicleSelector } from "@/components/VehicleSelector";
import { useAuth } from "@/context/AuthContext";
import {
  AIRLINES,
  AIRPORTS,
  PLACES,
  PlaceOption,
  calculateFare,
  evaluateSchedule,
  getBestShuttleSlot,
  getRecommendedVehicle,
  getVehicleOption,
  resolvePlaceFromText,
} from "@/data/shuttleConfig";
import {
  AirportCode,
  BookingState,
  PaymentMethod,
  SavedReservation,
  ServiceType,
  TripMode,
  VehicleType,
} from "@/types/booking";

const SMA_PLACE = PLACES.find((p) => p.id === "SMA")!;

const INITIAL_BOOKING: BookingState = {
  tripMode: "one_way",
  direction: "to_airport",
  airport: "BJX",
  serviceType: "shared",
  vehicleType: "sedan",
  firstName: "",
  lastName: "",
  phone: "",
  adults: 1,
  minors: 0,
  infants: 0,
  luggage: {
    personal: 1,
    carryOn: 1,
    checked: 0,
    oversized: 0,
  },
  travelDate: "",
  airline: "",
  flightNumber: "",
  flightTime: "12:00",
  shuttleTime: "08:30",
  returnDate: "",
  returnAirline: "",
  returnFlightNumber: "",
  returnFlightTime: "15:00",
  returnShuttleTime: "15:00",
  paymentMethod: "card",
  pickupAddress: "",
};

export default function HomePage() {
  const { user, openAuthModal, addReservation } = useAuth();

  const [originText, setOriginText] = useState(SMA_PLACE.label);
  const [destinationText, setDestinationText] = useState("");
  const [searchError, setSearchError] = useState("");

  const [paxPopoverOpen, setPaxPopoverOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [stage, setStage] = useState<"schedules" | "checkout">("schedules");
  const [booking, setBooking] = useState<BookingState>(INITIAL_BOOKING);
  const [confirmedReservation, setConfirmedReservation] =
    useState<SavedReservation | null>(null);

  const mainSectionRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    const ret = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 3
    )
      .toISOString()
      .split("T")[0];
    setBooking((prev) => ({
      ...prev,
      travelDate: prev.travelDate || today,
      returnDate: prev.returnDate || ret,
    }));
  }, []);

  useEffect(() => {
    if (user) {
      setBooking((prev) => ({
        ...prev,
        firstName: prev.firstName || user.firstName,
        lastName: prev.lastName || user.lastName,
        phone: prev.phone || user.phone,
      }));
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setPaxPopoverOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function computeLegShuttle(
    airportCode: AirportCode,
    dir: "to_airport" | "from_airport",
    flightTime: string
  ): string {
    const cfg = AIRPORTS[airportCode];
    if (dir === "from_airport") {
      return flightTime || "12:00";
    }
    return getBestShuttleSlot(airportCode, flightTime) ?? cfg.scheduleSlots[0];
  }

  function applyRoute(
    airportCode: AirportCode,
    direction: "to_airport" | "from_airport"
  ) {
    const cfg = AIRPORTS[airportCode];
    const returnDir =
      direction === "to_airport" ? "from_airport" : "to_airport";
    setBooking((prev) => ({
      ...prev,
      airport: airportCode,
      direction,
      serviceType: cfg.supportsShared ? prev.serviceType : "private",
      shuttleTime: computeLegShuttle(airportCode, direction, prev.flightTime),
      returnShuttleTime: computeLegShuttle(
        airportCode,
        returnDir,
        prev.returnFlightTime
      ),
    }));
  }

  function handleSelectOrigin(place: PlaceOption) {
    setSearchError("");
    setOriginText(place.label);

    if (place.kind === "airport") {
      // Coming back from airport -> San Miguel de Allende
      setDestinationText(SMA_PLACE.label);
      applyRoute(place.id as AirportCode, "from_airport");
    } else {
      // Departing from San Miguel de Allende -> Airport
      if (destinationText === SMA_PLACE.label) {
        setDestinationText("");
      }
      setBooking((prev) => ({ ...prev, direction: "to_airport" }));
    }
  }

  function handleSelectDestination(place: PlaceOption) {
    setSearchError("");
    setDestinationText(place.label);

    if (place.kind === "airport") {
      // Going from San Miguel de Allende -> Airport
      setOriginText(SMA_PLACE.label);
      applyRoute(place.id as AirportCode, "to_airport");
    } else {
      // Going to San Miguel de Allende <- Airport
      if (originText === SMA_PLACE.label) {
        setOriginText("");
      }
      setBooking((prev) => ({ ...prev, direction: "from_airport" }));
    }
  }

  function handleSwapDirection() {
    setSearchError("");
    const prevOrigin = originText;
    const prevDest = destinationText;
    setOriginText(prevDest);
    setDestinationText(prevOrigin);
    setBooking((prev) => {
      const nextDir =
        prev.direction === "to_airport" ? "from_airport" : "to_airport";
      const nextReturnDir =
        nextDir === "to_airport" ? "from_airport" : "to_airport";
      return {
        ...prev,
        direction: nextDir,
        shuttleTime: computeLegShuttle(prev.airport, nextDir, prev.flightTime),
        returnShuttleTime: computeLegShuttle(
          prev.airport,
          nextReturnDir,
          prev.returnFlightTime
        ),
      };
    });
  }

  function updatePassenger(
    field: "adults" | "minors" | "infants",
    delta: number
  ) {
    setBooking((prev) => {
      const min = field === "adults" ? 1 : 0;
      const next = Math.max(min, Math.min(10, prev[field] + delta));
      const updated = { ...prev, [field]: next };
      const nextTotal = updated.adults + updated.minors + updated.infants;
      const currentVehicle = getVehicleOption(updated.vehicleType);
      if (nextTotal > currentVehicle.maxPassengers) {
        updated.vehicleType = getRecommendedVehicle(nextTotal, updated.luggage);
      }
      return updated;
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchError("");
    setPaxPopoverOpen(false);

    const originMatch = resolvePlaceFromText(originText);
    const destMatch = resolvePlaceFromText(destinationText);

    // Smart route resolution (ida y vuelta)
    if (destMatch && destMatch.kind === "airport") {
      setOriginText(SMA_PLACE.label);
      setDestinationText(destMatch.label);
      applyRoute(destMatch.id as AirportCode, "to_airport");
    } else if (originMatch && originMatch.kind === "airport") {
      setOriginText(originMatch.label);
      setDestinationText(SMA_PLACE.label);
      applyRoute(originMatch.id as AirportCode, "from_airport");
    } else {
      setSearchError(
        "Escribe o elige un destino válido (ej. Aeropuerto del Bajío, Querétaro o CDMX / Estado de México)."
      );
      return;
    }

    if (
      booking.tripMode === "round_trip" &&
      booking.returnDate &&
      booking.travelDate &&
      booking.returnDate < booking.travelDate
    ) {
      setSearchError(
        "La fecha de regreso no puede ser anterior a la fecha de ida."
      );
      return;
    }

    setHasSearched(true);
    setStage("schedules");
    setConfirmedReservation(null);
    setTimeout(() => {
      mainSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  }

  function goToCheckout() {
    setStage("checkout");
    mainSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const totalPassengers = booking.adults + booking.minors + booking.infants;
  const passengerSummary = (() => {
    const parts: string[] = [];
    parts.push(`${booking.adults} ${booking.adults === 1 ? "adulto" : "adultos"}`);
    if (booking.minors > 0) {
      parts.push(`${booking.minors} ${booking.minors === 1 ? "niño" : "niños"}`);
    }
    if (booking.infants > 0) {
      parts.push(`${booking.infants} ${booking.infants === 1 ? "bebé" : "bebés"}`);
    }
    return parts.join(", ");
  })();
  const fare = calculateFare(booking);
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

  const canSubmit = Boolean(
    booking.firstName.trim() &&
      booking.lastName.trim() &&
      booking.phone.trim() &&
      booking.travelDate &&
      booking.airline &&
      booking.flightNumber.trim() &&
      booking.flightTime &&
      booking.shuttleTime &&
      (!isRoundTrip ||
        (booking.returnDate &&
          booking.returnAirline &&
          booking.returnFlightNumber.trim() &&
          booking.returnFlightTime &&
          booking.returnShuttleTime))
  );

  function handlePrimarySummaryAction() {
    if (stage === "schedules") {
      goToCheckout();
      return;
    }

    if (!user) {
      openAuthModal(
        "register",
        "Inicia sesión o crea tu cuenta para guardar esta reserva en tu perfil."
      );
      return;
    }

    if (!canSubmit) return;

    const saved = addReservation(
      booking,
      scheduleEval?.estimatedArrival || "",
      fare.totalUsd,
      isRoundTrip ? returnScheduleEval?.estimatedArrival : undefined
    );
    if (saved) {
      setConfirmedReservation(saved);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const originKind = resolvePlaceFromText(originText)?.kind;
  const destKind = resolvePlaceFromText(destinationText)?.kind;

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      {/* SOLID SINGLE-COLOR HOME HERO */}
      <div className="bg-brand pb-32 pt-6 text-white sm:pb-36 sm:pt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-[42px] sm:leading-[1.12]">
            Reserva tu shuttle al aeropuerto desde San Miguel de Allende.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Escribe hacia dónde viajas o desde qué aeropuerto llegas. Te
            mostramos todos los horarios, tarifas y el margen exacto para tu
            vuelo.
          </p>
        </div>
      </div>

      {/* FLOATING OMIO-STYLE SEARCH WIDGET */}
      <div className="relative z-20 mx-auto -mt-24 max-w-6xl px-4 sm:-mt-28 sm:px-6">
        <form
          onSubmit={handleSearchSubmit}
          className="rounded-2xl border border-border bg-surface p-4 shadow-lg sm:p-6"
        >
          {/* Top Bar inside Widget: Service Mode (No Prices) + Airline-style Solo ida / Redondo */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div
              role="group"
              aria-label="Tipo de servicio"
              className="inline-flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() =>
                  setBooking((prev) => ({ ...prev, serviceType: "shared" }))
                }
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 ${
                  booking.serviceType === "shared"
                    ? "bg-brand text-white shadow-xs"
                    : "border border-brand/30 bg-brand-tint text-brand hover:bg-brand-tint-hover"
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Shuttle Compartido</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setBooking((prev) => ({ ...prev, serviceType: "private" }))
                }
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 ${
                  booking.serviceType === "private"
                    ? "bg-brand text-white shadow-xs"
                    : "border border-brand/30 bg-brand-tint text-brand hover:bg-brand-tint-hover"
                }`}
              >
                <Car className="h-4 w-4" />
                <span>Traslado Privado</span>
              </button>
            </div>

            {/* Airline-style Solo ida / Redondo toggle */}
            <div
              role="radiogroup"
              aria-label="Tipo de viaje"
              className="inline-flex rounded-xl border border-border bg-canvas p-1 text-xs font-semibold"
            >
              {(
                [
                  { id: "one_way", label: "Solo ida", icon: ArrowRight },
                  {
                    id: "round_trip",
                    label: "Redondo",
                    icon: ArrowLeftRight,
                  },
                ] as {
                  id: TripMode;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((option) => {
                const Icon = option.icon;
                const active = booking.tripMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setSearchError("");
                      setBooking((prev) => {
                        const retDir =
                          prev.direction === "to_airport"
                            ? "from_airport"
                            : "to_airport";
                        return {
                          ...prev,
                          tripMode: option.id,
                          returnShuttleTime: computeLegShuttle(
                            prev.airport,
                            retDir,
                            prev.returnFlightTime
                          ),
                        };
                      });
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 transition-colors duration-150 ${
                      active
                        ? "bg-brand text-white"
                        : "text-ink-secondary hover:bg-surface hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Inputs Row with Free-Text Autocomplete + Passengers next to Search */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Origin + Swap + Destination */}
            <div className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-4">
              <LocationAutocomplete
                label="Desde"
                placeholder="Ej. San Miguel, Bajío..."
                value={originText}
                selectedKind={originKind}
                onChangeText={(text) => {
                  setOriginText(text);
                  setSearchError("");
                }}
                onSelectPlace={handleSelectOrigin}
              />

              <button
                type="button"
                onClick={handleSwapDirection}
                title="Invertir origen y destino"
                aria-label="Invertir origen y destino"
                className="absolute left-1/2 top-1/2 z-10 hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-brand shadow-xs transition-colors duration-150 hover:border-brand hover:bg-brand-tint sm:flex"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>

              <LocationAutocomplete
                label="Hacia"
                placeholder="Ej. Bajío, QRO, CDMX..."
                value={destinationText}
                selectedKind={destKind}
                onChangeText={(text) => {
                  setDestinationText(text);
                  setSearchError("");
                }}
                onSelectPlace={handleSelectDestination}
                extraLeftPadding
              />
            </div>

            {/* Custom Professional Date Picker */}
            <div className="lg:col-span-2">
              <DatePicker
                label="Fecha"
                value={booking.travelDate}
                onChange={(iso) => setBooking({ ...booking, travelDate: iso })}
              />
            </div>

            {/* Custom Direct Time Input */}
            <div className="lg:col-span-2">
              <TimePicker
                label={
                  booking.direction === "to_airport"
                    ? "Salida de vuelo"
                    : "Llegada de vuelo"
                }
                value={booking.flightTime}
                onChange={(time) =>
                  setBooking((prev) => {
                    const nextShuttle =
                      prev.direction === "from_airport"
                        ? time
                        : (getBestShuttleSlot(prev.airport, time) ??
                          prev.shuttleTime);
                    return {
                      ...prev,
                      flightTime: time,
                      shuttleTime: nextShuttle,
                    };
                  })
                }
              />
            </div>

            {/* Passengers Popover (Next to Search Button) */}
            <div className="relative lg:col-span-2" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setPaxPopoverOpen((o) => !o)}
                aria-expanded={paxPopoverOpen}
                aria-haspopup="dialog"
                className={`flex h-full w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                  paxPopoverOpen
                    ? "border-brand bg-surface ring-2 ring-brand/12"
                    : "border-border bg-canvas hover:border-border-hover"
                }`}
              >
                <Users className="h-4 w-4 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-ink-muted">
                    Pasajeros
                  </p>
                  <p className="truncate text-sm font-semibold text-ink">
                    {passengerSummary}
                  </p>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${
                    paxPopoverOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {paxPopoverOpen && (
                <div
                  role="dialog"
                  aria-label="Seleccionar pasajeros"
                  className="absolute right-0 top-[calc(100%+6px)] z-40 w-72 rounded-2xl border border-border bg-surface p-4 shadow-xl"
                >
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Pasajeros
                  </p>
                  <div className="divide-y divide-border">
                    {(
                      [
                        { key: "adults", label: "Adultos", sub: "12+ años" },
                        { key: "minors", label: "Niños", sub: "3–11 años" },
                        {
                          key: "infants",
                          label: "Bebés",
                          sub: "0–2 años · Sin costo",
                        },
                      ] as const
                    ).map((p) => (
                      <div
                        key={p.key}
                        className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {p.label}
                          </p>
                          <p className="text-[11px] text-ink-muted">{p.sub}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updatePassenger(p.key, -1)}
                            disabled={
                              p.key === "adults"
                                ? booking.adults <= 1
                                : booking[p.key] <= 0
                            }
                            aria-label={`Quitar ${p.label}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold text-ink tabular-nums">
                            {booking[p.key]}
                          </span>
                          <button
                            type="button"
                            onClick={() => updatePassenger(p.key, 1)}
                            aria-label={`Agregar ${p.label}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white transition-colors duration-150 hover:bg-brand-hover"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPaxPopoverOpen(false)}
                    className="mt-4 h-9 w-full rounded-xl bg-brand text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
                  >
                    Aplicar
                  </button>
                </div>
              )}
            </div>

            {/* Solid Primary Search Button */}
            <button
              type="submit"
              className="flex h-[54px] items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active lg:col-span-2 lg:h-auto"
            >
              <Search className="h-4 w-4" />
              <span>Buscar</span>
            </button>
          </div>

          {/* Return Leg Strip when Roundtrip is active */}
          {isRoundTrip && (
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-border pt-3 lg:grid-cols-12">
              <div className="flex items-center gap-3 rounded-xl border border-brand/20 bg-brand-tint/50 px-3.5 py-2.5 lg:col-span-4">
                <ArrowLeftRight className="h-4 w-4 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-brand">
                    Trayecto de regreso
                  </p>
                  <p className="truncate text-sm font-semibold text-ink">
                    {destinationText || "Aeropuerto"} →{" "}
                    {originText || "San Miguel de Allende"}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4">
                <DatePicker
                  label="Fecha de regreso"
                  value={booking.returnDate}
                  onChange={(iso) => {
                    setSearchError("");
                    setBooking({ ...booking, returnDate: iso });
                  }}
                />
              </div>

              <div className="lg:col-span-4">
                <TimePicker
                  label={
                    returnDirection === "to_airport"
                      ? "Salida de vuelo (regreso)"
                      : "Llegada de vuelo (regreso)"
                  }
                  value={booking.returnFlightTime}
                  onChange={(time) =>
                    setBooking((prev) => ({
                      ...prev,
                      returnFlightTime: time,
                      returnShuttleTime: computeLegShuttle(
                        prev.airport,
                        returnDirection,
                        time
                      ),
                    }))
                  }
                />
              </div>
            </div>
          )}

          {searchError && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-warn-border bg-warn-bg px-3.5 py-2.5 text-xs font-medium text-warn"
            >
              {searchError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-success" />
              Margen automático: 2 h antes en BJX y QRO · 3 h antes en MEX
            </span>
            <button
              type="button"
              onClick={handleSwapDirection}
              className="inline-flex items-center gap-1 font-semibold text-brand transition-colors duration-150 hover:text-brand-hover sm:hidden"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Invertir trayecto
            </button>
          </div>
        </form>
      </div>

      {/* MAIN BOOKING WORKSPACE (ONLY DISPLAYED AFTER SEARCH OR CONFIRMATION) */}
      <main
        ref={mainSectionRef}
        className="mx-auto mt-8 max-w-6xl scroll-mt-6 px-4 sm:px-6"
      >
        {confirmedReservation ? (
          /* Confirmation Receipt with direct link to Profile */
          <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-success">
                Reserva confirmada y guardada
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ink">
                Gracias por reservar, {confirmedReservation.firstName}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Código de reserva:{" "}
                <strong className="font-mono text-ink">
                  {confirmedReservation.code}
                </strong>
              </p>
            </div>

            <dl className="mt-6 space-y-3 rounded-xl border border-border bg-canvas p-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Ruta</dt>
                <dd className="font-semibold text-ink">
                  {confirmedReservation.direction === "to_airport"
                    ? `San Miguel → ${confirmedReservation.airport}`
                    : `${confirmedReservation.airport} → San Miguel`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Servicio</dt>
                <dd className="font-semibold text-ink">
                  {confirmedReservation.serviceType === "private"
                    ? `Traslado Privado · ${getVehicleOption(confirmedReservation.vehicleType).label}`
                    : "Shuttle Compartido"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">
                  {confirmedReservation.tripMode === "round_trip"
                    ? "Ida"
                    : "Fecha y horario"}
                </dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {confirmedReservation.travelDate} ·{" "}
                  {confirmedReservation.shuttleTime} (llegas{" "}
                  {confirmedReservation.estimatedArrival})
                </dd>
              </div>
              {confirmedReservation.tripMode === "round_trip" && (
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Regreso</dt>
                  <dd className="font-semibold text-ink tabular-nums">
                    {confirmedReservation.returnDate} ·{" "}
                    {confirmedReservation.returnShuttleTime} (llegas{" "}
                    {confirmedReservation.returnEstimatedArrival || "—"})
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-muted">
                  {confirmedReservation.tripMode === "round_trip"
                    ? "Vuelos"
                    : "Vuelo"}
                </dt>
                <dd className="text-right font-semibold text-ink">
                  <div>
                    {confirmedReservation.airline} #
                    {confirmedReservation.flightNumber} (
                    {confirmedReservation.flightTime})
                  </div>
                  {confirmedReservation.tripMode === "round_trip" &&
                    confirmedReservation.returnFlightNumber && (
                      <div className="mt-0.5 text-xs text-ink-secondary">
                        Regreso: {confirmedReservation.returnAirline} #
                        {confirmedReservation.returnFlightNumber} (
                        {confirmedReservation.returnFlightTime})
                      </div>
                    )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Método de pago</dt>
                <dd className="font-semibold text-ink">
                  {confirmedReservation.paymentMethod === "card"
                    ? "Tarjeta (Crédito / Débito)"
                    : "Efectivo al abordar"}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-ink">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  ${confirmedReservation.totalUsd} USD
                </dd>
              </div>
            </dl>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                href="/perfil"
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
              >
                <Ticket className="h-4 w-4" />
                <span>Ver en mi perfil</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setConfirmedReservation(null);
                  setHasSearched(false);
                  setStage("schedules");
                }}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface text-sm font-semibold text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Otra reserva</span>
              </button>
            </div>
          </div>
        ) : hasSearched ? (
          <div className="space-y-6">
            {/* 2-Step Switcher */}
            <nav
              aria-label="Pasos de reserva"
              className="inline-flex rounded-xl border border-border bg-surface p-1 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setStage("schedules")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 transition-colors duration-150 ${
                  stage === "schedules"
                    ? "bg-brand text-white"
                    : "text-ink-secondary hover:bg-canvas hover:text-ink"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px]">
                  {stage === "checkout" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    "1"
                  )}
                </span>
                <span>Elegir horario y servicio</span>
              </button>

              <button
                type="button"
                onClick={() => setStage("checkout")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 transition-colors duration-150 ${
                  stage === "checkout"
                    ? "bg-brand text-white"
                    : "text-ink-secondary hover:bg-canvas hover:text-ink"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px]">
                  2
                </span>
                <span>Equipaje, vuelo y pago</span>
              </button>
            </nav>

            <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
              {/* LEFT PANE */}
              <div className="lg:col-span-8">
                {stage === "schedules" ? (
                  <div className="space-y-5">
                    {(booking.serviceType === "private" ||
                      !AIRPORTS[booking.airport].supportsShared) && (
                      <section className="rounded-2xl border border-border bg-surface p-5">
                        <VehicleSelector
                          airport={booking.airport}
                          selected={booking.vehicleType}
                          totalPassengers={totalPassengers}
                          luggage={booking.luggage}
                          showPrice
                          onChange={(vehicleType: VehicleType) =>
                            setBooking((prev) => ({ ...prev, vehicleType }))
                          }
                        />
                      </section>
                    )}

                    <SchedulePicker
                      booking={booking}
                      leg="outbound"
                      hideProceed={isRoundTrip}
                      onSelectOption={(slot, serviceType: ServiceType) =>
                        setBooking((prev) => ({
                          ...prev,
                          shuttleTime: slot,
                          serviceType,
                        }))
                      }
                      onProceed={goToCheckout}
                    />

                    {isRoundTrip && (
                      <div className="border-t border-border pt-6">
                        <SchedulePicker
                          booking={booking}
                          leg="return"
                          onSelectOption={(slot, serviceType: ServiceType) =>
                            setBooking((prev) => ({
                              ...prev,
                              returnShuttleTime: slot,
                              serviceType,
                            }))
                          }
                          onProceed={goToCheckout}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <button
                      type="button"
                      onClick={() => setStage("schedules")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:text-brand"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Volver a horarios ({booking.shuttleTime})</span>
                    </button>

                    {/* Vehicle Selector in Checkout when Private */}
                    {(booking.serviceType === "private" ||
                      !AIRPORTS[booking.airport].supportsShared) && (
                      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                        <VehicleSelector
                          airport={booking.airport}
                          selected={booking.vehicleType}
                          totalPassengers={totalPassengers}
                          luggage={booking.luggage}
                          showPrice
                          onChange={(vehicleType: VehicleType) =>
                            setBooking((prev) => ({ ...prev, vehicleType }))
                          }
                        />
                      </section>
                    )}

                    {/* Luggage Card */}
                    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                      <div className="mb-4">
                        <h2 className="text-base font-bold text-ink">
                          ¿Cuánto equipaje llevas?
                        </h2>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Selecciona tus piezas para recomendarte el servicio
                          ideal.
                        </p>
                      </div>
                      <LuggageSelector
                        luggage={booking.luggage}
                        totalPassengers={totalPassengers}
                        serviceType={booking.serviceType}
                        onChange={(next) =>
                          setBooking({ ...booking, luggage: next })
                        }
                        onSwitchToPrivate={() =>
                          setBooking((prev) => ({
                            ...prev,
                            serviceType: "private",
                            vehicleType: getRecommendedVehicle(
                              totalPassengers,
                              prev.luggage
                            ),
                          }))
                        }
                      />
                    </section>

                    {/* Flight, Passenger & Payment Card */}
                    <section className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                        <div>
                          <h2 className="text-base font-bold text-ink">
                            Datos de vuelo y pasajero
                          </h2>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            Campos obligatorios marcados con *.
                          </p>
                        </div>
                        {!user && (
                          <button
                            type="button"
                            onClick={() =>
                              openAuthModal(
                                "register",
                                "Crea tu cuenta o inicia sesión para autocompletar tus datos y guardar esta reserva."
                              )
                            }
                            className="h-9 rounded-lg border border-brand/25 bg-brand-tint px-3.5 text-xs font-semibold text-brand transition-colors duration-150 hover:bg-brand-tint-hover"
                          >
                            ¿Primera vez? Crear cuenta / Entrar
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            {isRoundTrip ? "Aerolínea (Ida) *" : "Aerolínea *"}
                          </label>
                          <select
                            value={booking.airline}
                            onChange={(e) =>
                              setBooking({
                                ...booking,
                                airline: e.target.value,
                              })
                            }
                            className="ui-field"
                          >
                            <option value="">Selecciona aerolínea</option>
                            {AIRLINES.map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            {isRoundTrip
                              ? "Número de vuelo (Ida) *"
                              : "Número de vuelo *"}
                          </label>
                          <input
                            type="text"
                            value={booking.flightNumber}
                            onChange={(e) =>
                              setBooking({
                                ...booking,
                                flightNumber: e.target.value.toUpperCase(),
                              })
                            }
                            placeholder="Ej. AM 402"
                            className="ui-field uppercase"
                          />
                        </div>
                      </div>

                      {isRoundTrip && (
                        <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-canvas p-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                              Aerolínea (Regreso) *
                            </label>
                            <select
                              value={booking.returnAirline}
                              onChange={(e) =>
                                setBooking({
                                  ...booking,
                                  returnAirline: e.target.value,
                                })
                              }
                              className="ui-field"
                            >
                              <option value="">Selecciona aerolínea</option>
                              {AIRLINES.map((a) => (
                                <option key={a} value={a}>
                                  {a}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                              Número de vuelo (Regreso) *
                            </label>
                            <input
                              type="text"
                              value={booking.returnFlightNumber}
                              onChange={(e) =>
                                setBooking({
                                  ...booking,
                                  returnFlightNumber:
                                    e.target.value.toUpperCase(),
                                })
                              }
                              placeholder="Ej. AM 405"
                              className="ui-field uppercase"
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            Nombre *
                          </label>
                          <input
                            type="text"
                            value={booking.firstName}
                            onChange={(e) =>
                              setBooking({
                                ...booking,
                                firstName: e.target.value,
                              })
                            }
                            placeholder="Nombre"
                            className="ui-field"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            Apellido *
                          </label>
                          <input
                            type="text"
                            value={booking.lastName}
                            onChange={(e) =>
                              setBooking({
                                ...booking,
                                lastName: e.target.value,
                              })
                            }
                            placeholder="Apellido"
                            className="ui-field"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            Teléfono / WhatsApp *
                          </label>
                          <input
                            type="tel"
                            value={booking.phone}
                            onChange={(e) =>
                              setBooking({ ...booking, phone: e.target.value })
                            }
                            placeholder="+52 415 123 4567"
                            className="ui-field"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                          Hotel o dirección en San Miguel de Allende
                        </label>
                        <input
                          type="text"
                          value={booking.pickupAddress}
                          onChange={(e) =>
                            setBooking({
                              ...booking,
                              pickupAddress: e.target.value,
                            })
                          }
                          placeholder="Ej. Hotel Rosewood, Nemesio Diez 11"
                          className="ui-field"
                        />
                      </div>

                      {/* Payment Method */}
                      <div className="border-t border-border pt-5">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          Método de pago
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {(
                            [
                              {
                                id: "card",
                                title: "Tarjeta (Crédito / Débito)",
                                desc: "Cargo seguro al confirmar",
                                icon: CreditCard,
                              },
                              {
                                id: "cash",
                                title: "Efectivo",
                                desc: "Paga directamente al conductor",
                                icon: Banknote,
                              },
                            ] as {
                              id: PaymentMethod;
                              title: string;
                              desc: string;
                              icon: React.ComponentType<{ className?: string }>;
                            }[]
                          ).map((m) => {
                            const Icon = m.icon;
                            const active = booking.paymentMethod === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() =>
                                  setBooking({
                                    ...booking,
                                    paymentMethod: m.id,
                                  })
                                }
                                className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors duration-150 ${
                                  active
                                    ? "border-brand bg-brand-tint/60 ring-1 ring-brand"
                                    : "border-border bg-surface hover:border-border-hover hover:bg-surface-hover"
                                }`}
                              >
                                <div
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
                                    active
                                      ? "bg-brand text-white"
                                      : "bg-canvas text-ink-secondary"
                                  }`}
                                >
                                  <Icon className="h-5 w-5" />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-ink">
                                    {m.title}
                                  </p>
                                  <p className="text-xs text-ink-muted">
                                    {m.desc}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  </div>
                )}
              </div>

              {/* RIGHT PANE: STICKY SUMMARY */}
              <div className="lg:col-span-4">
                <BookingSummary
                  booking={booking}
                  stage={stage}
                  isAuthenticated={Boolean(user)}
                  canSubmit={canSubmit}
                  onPrimaryAction={handlePrimarySummaryAction}
                />
              </div>
            </div>
          </div>
        ) : null}

        {/* HOME TRUST / OVERVIEW SECTION */}
        <section
          className={`${hasSearched || confirmedReservation ? "mt-16 border-t border-border" : "mt-4"} py-10`}
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-ink">
                Llegada puntual garantizada
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Calculamos tu traslado con 2 horas de margen en BJX, QRO y GDL,
                y 3 horas en MEX para evitar contratiempos.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-ink">
                Servicio puerta a puerta
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Te recogemos o dejamos directamente en tu hotel o domicilio en
                San Miguel de Allende con monitoreo de vuelo incluido.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <Ticket className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-ink">
                Gestiona tus reservas
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Inicia sesión o crea tu cuenta para consultar todas tus reservas
                activas y tus datos de viaje desde tu perfil.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
