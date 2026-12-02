"use client";

import { Check, Luggage, Users } from "lucide-react";
import {
  AIRPORTS,
  VEHICLE_OPTIONS,
  getRecommendedVehicle,
} from "@/data/shuttleConfig";
import { AirportCode, LuggageCounts, VehicleType } from "@/types/booking";

interface VehicleSelectorProps {
  airport: AirportCode;
  selected: VehicleType;
  totalPassengers: number;
  luggage: LuggageCounts;
  showPrice?: boolean;
  onChange: (vehicle: VehicleType) => void;
}

function SedanIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16h3.5m29.5 0h5a2 2 0 0 0 2-2v-1.5a2 2 0 0 0-1.4-1.9l-4.6-1.4-4.2-4.4A2.5 2.5 0 0 0 32 4H17.5a2.5 2.5 0 0 0-1.9.9L11.5 9.5 5.6 10.7A2 2 0 0 0 4 12.7V16Z" />
      <path d="M13 9.5h22.5M23 4.2v5.3" />
      <circle cx="12.5" cy="17" r="3" />
      <circle cx="34.5" cy="17" r="3" />
      <path d="M15.5 17h16" />
    </svg>
  );
}

function SuvIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16.5h4m29 0h5a2 2 0 0 0 2-2v-2.2a2 2 0 0 0-1.5-1.9L38 9.2 35.4 4.8A2 2 0 0 0 33.7 3.8H11.5a2 2 0 0 0-1.8 1.1L7.5 9.5 5.2 10.3A2 2 0 0 0 4 12.2v4.3Z" />
      <path d="M8.5 9.5h29M19.5 3.8v5.7M29 3.8v5.7" />
      <circle cx="12.5" cy="17.2" r="3.2" />
      <circle cx="34.5" cy="17.2" r="3.2" />
      <path d="M15.7 17.2h15.6" />
    </svg>
  );
}

function VanIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16.5h4m29 0h5a2 2 0 0 0 2-2v-3a2 2 0 0 0-.7-1.5L39.5 5.2A2.2 2.2 0 0 0 37.8 4H7.5A2.5 2.5 0 0 0 5 6.5V16.5Z" />
      <path d="M5 10.2h37.5M15 4v6.2M24.5 4v6.2M34 4v6.2" />
      <circle cx="12.5" cy="17.2" r="3.1" />
      <circle cx="34.5" cy="17.2" r="3.1" />
      <path d="M15.6 17.2h15.8" />
    </svg>
  );
}

const VEHICLE_ICONS: Record<
  VehicleType,
  React.ComponentType<{ className?: string }>
> = {
  sedan: SedanIcon,
  suv: SuvIcon,
  van: VanIcon,
};

export function VehicleSelector({
  airport,
  selected,
  totalPassengers,
  luggage,
  showPrice = true,
  onChange,
}: VehicleSelectorProps) {
  const airportCfg = AIRPORTS[airport];
  const recommended = getRecommendedVehicle(totalPassengers, luggage);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-ink">
            Elige el vehículo para tu traslado privado
          </h3>
          <p className="text-xs text-ink-muted">
            Selecciona según el tamaño de tu grupo y tu equipaje.
          </p>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="Tipo de vehículo privado"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {VEHICLE_OPTIONS.map((vehicle) => {
          const Icon = VEHICLE_ICONS[vehicle.id];
          const isSelected = selected === vehicle.id;
          const isTooSmall = totalPassengers > vehicle.maxPassengers;
          const isRecommended = recommended === vehicle.id && !isTooSmall;
          const routePrice = airportCfg.privatePriceUsd + vehicle.surchargeUsd;

          return (
            <button
              key={vehicle.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isTooSmall}
              onClick={() => onChange(vehicle.id)}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
                isSelected
                  ? "border-brand bg-brand-tint/65 ring-1 ring-brand"
                  : "border-border bg-surface hover:border-brand/40 hover:bg-surface-hover"
              }`}
            >
              <div>
                {/* Top Row: Icon + Status/Check */}
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-11 w-16 items-center justify-center rounded-xl transition-colors duration-150 ${
                      isSelected
                        ? "bg-brand text-white"
                        : "bg-canvas text-brand"
                    }`}
                  >
                    <Icon className="h-6 w-11" />
                  </div>

                  {isSelected ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : isRecommended ? (
                    <span className="rounded-md bg-brand-tint px-2 py-0.5 text-[10px] font-semibold text-brand">
                      Sugerido
                    </span>
                  ) : null}
                </div>

                {/* Title & Description */}
                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-bold text-ink">{vehicle.label}</p>
                    {showPrice && (
                      <span className="text-sm font-bold text-brand tabular-nums">
                        ${routePrice}
                        <span className="ml-0.5 text-[10px] font-medium text-ink-muted">
                          USD
                        </span>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {isTooSmall
                      ? `Máximo ${vehicle.maxPassengers} pasajeros`
                      : vehicle.subtitle}
                  </p>
                </div>
              </div>

              {/* Capacity Specs */}
              <div className="mt-3.5 flex items-center gap-3 border-t border-border pt-2.5 text-[11px] font-medium text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-ink-muted" />
                  Hasta {vehicle.maxPassengers}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Luggage className="h-3.5 w-3.5 text-ink-muted" />
                  Hasta {vehicle.maxLargeBags}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
