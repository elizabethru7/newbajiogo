"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  Clock,
  CreditCard,
  Luggage,
  MapPin,
  Plane,
  Plus,
  Ticket,
  User,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { AIRPORTS, getVehicleOption } from "@/data/shuttleConfig";

export default function ProfilePage() {
  const {
    user,
    hydrated,
    reservations,
    openAuthModal,
    updateProfile,
    cancelReservation,
  } = useAuth();

  const [filter, setFilter] = useState<"confirmed" | "cancelled" | "all">(
    "confirmed"
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setPhone(user.phone);
    }
  }, [user]);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) return;
    updateProfile({ firstName, lastName, phone });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  const confirmedCount = reservations.filter(
    (r) => r.status === "confirmed"
  ).length;
  const cancelledCount = reservations.filter(
    (r) => r.status === "cancelled"
  ).length;

  const visibleReservations = reservations.filter((r) => {
    if (filter === "all") return true;
    return r.status === filter;
  });

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0) || ""}`.toUpperCase()
    : "";

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <Navbar />

      {/* Solid Header Strip */}
      <div className="bg-brand pb-16 pt-6 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
              Cuenta de cliente
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Mi perfil y reservas
            </h1>
          </div>

          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-brand transition-colors duration-150 hover:bg-slate-100"
          >
            <Plus className="h-4 w-4" />
            <span>Nueva reserva</span>
          </Link>
        </div>
      </div>

      <main className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        {!hydrated ? (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
            Cargando perfil...
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-tint text-brand">
              <User className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-ink">
              Inicia sesión para ver tu perfil
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Aquí podrás consultar todas tus reservas activas, horarios de
              shuttle y editar tus datos de contacto.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="h-11 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="h-11 rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-ink transition-colors duration-150 hover:border-border-hover hover:bg-canvas"
              >
                Crear cuenta nueva
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT: Profile Details & Edit Form */}
            <aside className="rounded-2xl border border-border bg-surface p-6 shadow-xs lg:col-span-4">
              <div className="flex items-center gap-3.5 border-b border-border pb-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white">
                  {initials || "BG"}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-ink">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="truncate text-xs text-ink-muted">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="my-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-canvas p-3">
                  <p className="text-[11px] font-medium text-ink-muted">
                    Activas
                  </p>
                  <p className="mt-0.5 text-xl font-bold text-ink tabular-nums">
                    {confirmedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-canvas p-3">
                  <p className="text-[11px] font-medium text-ink-muted">
                    Historial total
                  </p>
                  <p className="mt-0.5 text-xl font-bold text-ink tabular-nums">
                    {reservations.length}
                  </p>
                </div>
              </div>

              {/* Editable Contact Form */}
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Datos personales
                </p>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="ui-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="ui-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="ui-field"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-1 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Cambios guardados</span>
                    </>
                  ) : (
                    <span>Guardar datos</span>
                  )}
                </button>
              </form>
            </aside>

            {/* RIGHT: Reservations List */}
            <section className="space-y-4 lg:col-span-8">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-4 shadow-xs">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4.5 w-4.5 text-brand" />
                  <h2 className="text-base font-bold text-ink">Mis reservas</h2>
                </div>

                <div
                  role="tablist"
                  className="inline-flex rounded-lg border border-border bg-canvas p-0.5 text-xs font-semibold"
                >
                  {(
                    [
                      {
                        id: "confirmed",
                        label: `Activas (${confirmedCount})`,
                      },
                      {
                        id: "cancelled",
                        label: `Canceladas (${cancelledCount})`,
                      },
                      { id: "all", label: `Todas (${reservations.length})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab.id}
                      onClick={() => setFilter(tab.id)}
                      className={`rounded-md px-3 py-1.5 transition-colors duration-150 ${
                        filter === tab.id
                          ? "bg-brand text-white"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reservations Cards */}
              {visibleReservations.length === 0 ? (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-canvas text-ink-muted">
                    <Ticket className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">
                    {reservations.length === 0
                      ? "Aún no tienes reservas"
                      : "No hay reservas en esta categoría"}
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    {reservations.length === 0
                      ? "Reserva tu primer shuttle al aeropuerto y aparecerá aquí."
                      : "Cambia el filtro para ver otras reservas."}
                  </p>
                  {reservations.length === 0 && (
                    <Link
                      href="/"
                      className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
                    >
                      <span>Reservar ahora</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {visibleReservations.map((res) => {
                    const airport = AIRPORTS[res.airport];
                    const totalPax = res.adults + res.minors + res.infants;
                    const totalBags =
                      res.luggage.personal +
                      res.luggage.carryOn +
                      res.luggage.checked +
                      res.luggage.oversized;
                    const fromLabel =
                      res.direction === "to_airport"
                        ? "San Miguel (SMA)"
                        : `${airport.code} · ${airport.city}`;
                    const toLabel =
                      res.direction === "to_airport"
                        ? `${airport.code} · ${airport.city}`
                        : "San Miguel (SMA)";

                    return (
                      <article
                        key={res.id}
                        className="rounded-2xl border border-border bg-surface p-5 transition-colors duration-150 hover:border-border-hover"
                      >
                        {/* Top row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink">
                              {res.code}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                res.status === "confirmed"
                                  ? "border border-success-border bg-success-bg text-success"
                                  : "border border-border bg-canvas text-ink-muted"
                              }`}
                            >
                              {res.status === "confirmed"
                                ? "Confirmada"
                                : "Cancelada"}
                            </span>
                            <span className="rounded-md bg-brand-tint px-2 py-0.5 text-[11px] font-semibold text-brand">
                              {res.serviceType === "private"
                                ? `Privado · ${getVehicleOption(res.vehicleType).label}`
                                : "Shuttle Compartido"}
                            </span>
                            {res.tripMode === "round_trip" && (
                              <span className="rounded-md border border-brand/25 bg-surface px-2 py-0.5 text-[11px] font-semibold text-brand">
                                Redondo
                              </span>
                            )}
                          </div>

                          <p className="text-lg font-bold text-ink tabular-nums">
                            ${res.totalUsd}{" "}
                            <span className="text-xs font-medium text-ink-muted">
                              USD
                            </span>
                          </p>
                        </div>

                        {/* Route & Time */}
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
                            <span>{fromLabel}</span>
                            {res.tripMode === "round_trip" ? (
                              <ArrowLeftRight className="h-4 w-4 text-brand" />
                            ) : (
                              <ArrowRight className="h-4 w-4 text-brand" />
                            )}
                            <span>{toLabel}</span>
                          </div>

                          <div className="flex flex-col gap-1 text-xs font-semibold text-ink tabular-nums sm:items-end">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                                <Calendar className="h-3.5 w-3.5 text-brand" />
                                {res.tripMode === "round_trip" ? "Ida: " : ""}
                                {res.travelDate}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-brand" />
                                {res.shuttleTime} → {res.estimatedArrival}
                              </span>
                            </div>
                            {res.tripMode === "round_trip" && res.returnDate && (
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                                  <Calendar className="h-3.5 w-3.5 text-brand" />
                                  Regreso: {res.returnDate}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5 text-brand" />
                                  {res.returnShuttleTime} →{" "}
                                  {res.returnEstimatedArrival || "—"}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Details grid */}
                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
                          <span className="inline-flex items-center gap-1.5">
                            <Plane className="h-3.5 w-3.5 text-ink-muted" />
                            {res.airline} · #{res.flightNumber} ({res.flightTime}
                            )
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-ink-muted" />
                            {totalPax} {totalPax === 1 ? "pasajero" : "pasajeros"}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Luggage className="h-3.5 w-3.5 text-ink-muted" />
                            {totalBags} {totalBags === 1 ? "pieza" : "piezas"}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            {res.paymentMethod === "card" ? (
                              <CreditCard className="h-3.5 w-3.5 text-ink-muted" />
                            ) : (
                              <Banknote className="h-3.5 w-3.5 text-ink-muted" />
                            )}
                            {res.paymentMethod === "card"
                              ? "Tarjeta"
                              : "Efectivo"}
                          </span>
                          {res.pickupAddress && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                              {res.pickupAddress}
                            </span>
                          )}
                        </div>

                        {/* Footer action (with safe confirmation) */}
                        {res.status === "confirmed" && (
                          <div className="mt-4 flex items-center justify-end border-t border-border pt-3.5">
                            {confirmCancelId === res.id ? (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-ink-secondary">
                                  ¿Cancelar esta reserva?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    cancelReservation(res.id);
                                    setConfirmCancelId(null);
                                  }}
                                  className="h-8 rounded-lg bg-danger px-3 font-semibold text-white transition-opacity duration-150 hover:opacity-90"
                                >
                                  Sí, cancelar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(null)}
                                  className="h-8 rounded-lg border border-border px-3 font-semibold text-ink transition-colors duration-150 hover:bg-canvas"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(res.id)}
                                className="text-xs font-semibold text-ink-muted transition-colors duration-150 hover:text-danger"
                              >
                                Cancelar reserva
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
