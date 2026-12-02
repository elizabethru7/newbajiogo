"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Plane, X } from "lucide-react";
import { PLACES, PlaceOption, searchPlaces } from "@/data/shuttleConfig";

interface LocationAutocompleteProps {
  label: string;
  placeholder: string;
  value: string;
  selectedKind?: "city" | "airport";
  onChangeText: (text: string) => void;
  onSelectPlace: (place: PlaceOption) => void;
  extraLeftPadding?: boolean;
}

export function LocationAutocomplete({
  label,
  placeholder,
  value,
  selectedKind,
  onChangeText,
  onSelectPlace,
  extraLeftPadding = false,
}: LocationAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const suggestions = searchPlaces(value);

  useEffect(() => {
    setHighlightIndex(0);
  }, [value, open]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function handlePick(place: PlaceOption) {
    onSelectPlace(place);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex(
        (i) => (i - 1 + suggestions.length) % suggestions.length
      );
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      handlePick(suggestions[highlightIndex] || suggestions[0]);
    }
  }

  const LeadingIcon = selectedKind === "airport" ? Plane : MapPin;

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={() => {
          inputRef.current?.focus();
          setOpen(true);
        }}
        className={`flex cursor-text items-center gap-2.5 rounded-xl border bg-canvas px-3.5 py-2.5 transition-colors duration-150 ${
          open
            ? "border-brand bg-surface ring-2 ring-brand/12"
            : "border-border hover:border-border-hover"
        } ${extraLeftPadding ? "sm:pl-5" : ""}`}
      >
        <LeadingIcon className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label className="block cursor-text text-[11px] font-medium text-ink-muted">
            {label}
          </label>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onChangeText(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={open}
            className="w-full bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-ink-muted"
          />
        </div>
        {value && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Limpiar ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              onChangeText("");
              setOpen(true);
              inputRef.current?.focus();
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-80 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl sm:min-w-[320px]"
        >
          {suggestions.length > 0 ? (
            <>
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Rutas sugeridas
              </p>
              {suggestions.map((place, idx) => {
                const Icon = place.kind === "airport" ? Plane : MapPin;
                const isHighlighted = idx === highlightIndex;
                return (
                  <button
                    key={place.id}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setHighlightIndex(idx)}
                    onClick={() => handlePick(place)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors duration-150 ${
                      isHighlighted ? "bg-brand-tint" : "hover:bg-canvas"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          place.kind === "airport"
                            ? "bg-brand text-white"
                            : "bg-canvas text-brand"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {place.label}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {place.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                      {place.kind === "airport" ? "Aeropuerto" : "Ciudad"}
                    </span>
                  </button>
                );
              })}
            </>
          ) : (
            <div className="p-3">
              <p className="text-xs font-semibold text-ink">
                No encontramos &ldquo;{value}&rdquo;
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Operamos rutas entre San Miguel de Allende y los siguientes
                aeropuertos:
              </p>
              <div className="mt-2.5 space-y-1">
                {PLACES.filter((place) => place.id !== "GDL").map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handlePick(place)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-brand transition-colors duration-150 hover:bg-brand-tint"
                  >
                    <span>{place.label}</span>
                    <span className="text-[11px] font-normal text-ink-muted">
                      {place.state}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
