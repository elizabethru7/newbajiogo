import {
  AirportCode,
  AirportConfig,
  BookingState,
  LuggageCounts,
  LuggageKey,
  ScheduleEvaluation,
  VehicleType,
} from "@/types/booking";

export const AIRPORTS: Record<AirportCode, AirportConfig> = {
  BJX: {
    code: "BJX",
    name: "Aeropuerto Internacional del Bajío",
    city: "León / Guanajuato",
    durationMinutes: 90,
    requiredBufferMinutes: 120, // 2 horas antes
    supportsShared: true,
    sharedMinPassengers: 1,
    sharedPriceUsd: 34,
    privatePriceUsd: 135,
    scheduleSlots: [
      "04:00",
      "05:30",
      "07:00",
      "08:30",
      "10:00",
      "11:30",
      "13:00",
      "14:30",
      "16:00",
      "18:00",
      "20:00",
    ],
  },
  QRO: {
    code: "QRO",
    name: "Aeropuerto Intercontinental de Querétaro",
    city: "Querétaro",
    durationMinutes: 90,
    requiredBufferMinutes: 120, // 2 horas antes
    supportsShared: true,
    sharedMinPassengers: 1,
    sharedPriceUsd: 36,
    privatePriceUsd: 135,
    scheduleSlots: [
      "04:00",
      "05:30",
      "07:00",
      "08:30",
      "10:00",
      "11:30",
      "13:00",
      "14:30",
      "16:00",
      "18:00",
      "20:00",
    ],
  },
  MEX: {
    code: "MEX",
    name: "Aeropuerto Internacional de la Ciudad de México",
    city: "Ciudad de México (AICM)",
    durationMinutes: 240, // 4 horas
    requiredBufferMinutes: 180, // 3 horas antes en MEX
    supportsShared: true,
    sharedMinPassengers: 2,
    sharedPriceUsd: 109,
    privatePriceUsd: 360,
    scheduleSlots: [
      "03:00",
      "05:00",
      "07:00",
      "09:00",
      "11:00",
      "13:00",
      "15:00",
      "17:00",
    ],
  },
  GDL: {
    code: "GDL",
    name: "Aeropuerto Internacional de Guadalajara",
    city: "Guadalajara",
    durationMinutes: 270, // 4 h 30 min
    requiredBufferMinutes: 120, // 2 horas antes
    supportsShared: false,
    sharedMinPassengers: 1,
    sharedPriceUsd: 0,
    privatePriceUsd: 390,
    scheduleSlots: [
      "04:00",
      "06:00",
      "08:00",
      "10:00",
      "12:00",
      "14:00",
      "16:00",
    ],
  },
};

export interface PlaceOption {
  id: "SMA" | AirportCode;
  kind: "city" | "airport";
  code: string;
  label: string;
  subtitle: string;
  state: string;
  keywords: string[];
}

export const PLACES: PlaceOption[] = [
  {
    id: "SMA",
    kind: "city",
    code: "SMA",
    label: "San Miguel de Allende",
    subtitle: "Guanajuato · Centro / Hoteles / Domicilio",
    state: "Guanajuato",
    keywords: [
      "san miguel",
      "san miguel de allende",
      "sma",
      "allende",
      "centro",
      "hotel",
      "guanajuato",
    ],
  },
  {
    id: "BJX",
    kind: "airport",
    code: "BJX",
    label: "Aeropuerto del Bajío (BJX)",
    subtitle: "León / Silao, Guanajuato · 1 h 30 min",
    state: "Guanajuato",
    keywords: [
      "bjx",
      "bajio",
      "aeropuerto del bajio",
      "aeropuerto bajio",
      "leon",
      "silao",
      "guanajuato",
      "gto",
    ],
  },
  {
    id: "QRO",
    kind: "airport",
    code: "QRO",
    label: "Aeropuerto de Querétaro (QRO)",
    subtitle: "Querétaro · 1 h 30 min",
    state: "Querétaro",
    keywords: [
      "qro",
      "queretaro",
      "aeropuerto queretaro",
      "aeropuerto de queretaro",
      "intercontinental",
    ],
  },
  {
    id: "MEX",
    kind: "airport",
    code: "MEX",
    label: "Aeropuerto de Ciudad de México (MEX)",
    subtitle: "CDMX / Estado de México (AICM) · 4 h",
    state: "Ciudad de México / Estado de México",
    keywords: [
      "mex",
      "cdmx",
      "mexico",
      "ciudad de mexico",
      "estado de mexico",
      "edomex",
      "aicm",
      "benito juarez",
      "df",
      "aeropuerto mexico",
      "aeropuerto cdmx",
    ],
  },
  {
    id: "GDL",
    kind: "airport",
    code: "GDL",
    label: "Aeropuerto de Guadalajara (GDL)",
    subtitle: "Guadalajara, Jalisco · 4 h 30 min",
    state: "Jalisco",
    keywords: [
      "gdl",
      "guadalajara",
      "jalisco",
      "aeropuerto guadalajara",
      "miguel hidalgo",
    ],
  },
];

export function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function searchPlaces(query: string): PlaceOption[] {
  const q = normalizeQuery(query);
  // Quick-select list excludes GDL unless the user explicitly searches for it
  if (!q) return PLACES.filter((place) => place.id !== "GDL");

  return PLACES.filter((place) => {
    const haystack = normalizeQuery(
      `${place.code} ${place.label} ${place.subtitle} ${place.state} ${place.keywords.join(" ")}`
    );
    return haystack.includes(q);
  });
}

export function resolvePlaceFromText(query: string): PlaceOption | null {
  const q = normalizeQuery(query);
  if (!q) return null;

  // Exact code or label match first
  const exact = PLACES.find(
    (p) =>
      normalizeQuery(p.code) === q ||
      normalizeQuery(p.label) === q ||
      p.keywords.some((k) => normalizeQuery(k) === q)
  );
  if (exact) return exact;

  // Prefer airport match when user mentions airport/bajio/edomex/etc.
  const matches = searchPlaces(q);
  if (matches.length === 0) return null;
  if (q.includes("aeropuerto") || q.includes("bajio")) {
    const airportMatch = matches.find((m) => m.kind === "airport");
    if (airportMatch) return airportMatch;
  }
  return matches[0];
}

export const AIRLINES = [
  "(AM) Aeroméxico",
  "(AA) American Airlines",
  "(UA) United Airlines",
  "(DL) Delta Air Lines",
  "(Y4) Volaris",
  "(VB) Viva Aerobus",
  "(AC) Air Canada",
  "(AS) Alaska Airlines",
  "(B6) JetBlue",
  "(AF) Air France",
  "(IB) Iberia",
  "(KL) KLM",
  "(LH) Lufthansa",
  "(BA) British Airways",
  "(CM) Copa Airlines",
  "(AV) Avianca",
  "(F9) Frontier Airlines",
  "(WS) WestJet",
  "Otra aerolínea",
];

export interface LuggageOption {
  key: LuggageKey;
  label: string;
  subtitle: string;
  extraFeeUsd: number;
}

export const LUGGAGE_OPTIONS: LuggageOption[] = [
  {
    key: "personal",
    label: "Mochila / Personal",
    subtitle: "Bolso o mochila bajo el asiento",
    extraFeeUsd: 0,
  },
  {
    key: "carryOn",
    label: "Equipaje de mano",
    subtitle: "Maleta de cabina (hasta 10 kg)",
    extraFeeUsd: 0,
  },
  {
    key: "checked",
    label: "Maleta documentada",
    subtitle: "Maleta grande (hasta 23 kg)",
    extraFeeUsd: 0,
  },
  {
    key: "oversized",
    label: "Equipaje especial",
    subtitle: "Palos de golf, carriola, bicicleta",
    extraFeeUsd: 15,
  },
];

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): {
  formatted: string;
  nextDay: boolean;
} {
  const nextDay = totalMinutes >= 24 * 60;
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return {
    formatted: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    nextDay,
  };
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

/**
 * Finds the latest scheduled shuttle slot that still arrives at least
 * `requiredBufferMinutes` (2h for BJX/QRO/GDL, 3h for MEX) before the flight.
 */
export function getBestShuttleSlot(
  airportCode: AirportCode,
  flightTime: string
): string | null {
  const airport = AIRPORTS[airportCode];
  if (!flightTime || !flightTime.includes(":")) {
    return airport.scheduleSlots[0] ?? null;
  }
  const flightMin = timeToMinutes(flightTime);
  const validSlots = airport.scheduleSlots.filter(
    (slot) =>
      flightMin - (timeToMinutes(slot) + airport.durationMinutes) >=
      airport.requiredBufferMinutes
  );
  if (validSlots.length > 0) {
    // Latest safe slot so passenger doesn't wait unnecessarily long
    return validSlots[validSlots.length - 1];
  }
  return null;
}

export function evaluateSchedule(
  airportCode: AirportCode,
  direction: "to_airport" | "from_airport",
  shuttleTime: string,
  flightTime: string
): ScheduleEvaluation {
  const airport = AIRPORTS[airportCode];
  const startMin = timeToMinutes(shuttleTime);
  const arrivalMin = startMin + airport.durationMinutes;
  const { formatted: estimatedArrival, nextDay: arrivesNextDay } =
    minutesToTime(arrivalMin);

  if (direction === "from_airport") {
    if (!flightTime) {
      return {
        estimatedArrival,
        arrivesNextDay,
        minutesBeforeFlight: null,
        level: "neutral",
        title: `Llegada estimada a San Miguel: ${estimatedArrival}`,
        message:
          "Ingresa la hora de llegada de tu vuelo para validar que tengas margen para migración y equipaje.",
      };
    }

    const flightMin = timeToMinutes(flightTime);
    const waitAfterLanding = startMin - flightMin;

    if (waitAfterLanding < 30) {
      const betterSlot = airport.scheduleSlots.find(
        (slot) => timeToMinutes(slot) >= flightMin + 45
      );
      return {
        estimatedArrival,
        arrivesNextDay,
        minutesBeforeFlight: waitAfterLanding,
        level: "critical",
        title: "Horario demasiado cercano al aterrizaje",
        message:
          "Necesitas al menos 45 min después de aterrizar para pasar migración y recoger maletas.",
        recommendedSlot: betterSlot,
      };
    }

    return {
      estimatedArrival,
      arrivesNextDay,
      minutesBeforeFlight: waitAfterLanding,
      level: "optimal",
      title: `Buen margen tras tu aterrizaje (${formatDuration(waitAfterLanding)})`,
      message: `Monitoreamos tu vuelo en tiempo real. Llegarías a San Miguel aprox. a las ${estimatedArrival}.`,
    };
  }

  // Direction: to_airport
  if (!flightTime) {
    return {
      estimatedArrival,
      arrivesNextDay,
      minutesBeforeFlight: null,
      level: "neutral",
      title: `Llegada estimada a ${airport.code}: ${estimatedArrival}`,
      message: `Ingresa la hora de salida de tu vuelo para verificar el margen requerido de ${airport.requiredBufferMinutes / 60} horas.`,
    };
  }

  const flightMin = timeToMinutes(flightTime);
  const minutesBeforeFlight = flightMin - arrivalMin;
  const requiredHours = airport.requiredBufferMinutes / 60;

  const recommendedSlot = [...airport.scheduleSlots]
    .reverse()
    .find(
      (slot) =>
        flightMin - (timeToMinutes(slot) + airport.durationMinutes) >=
        airport.requiredBufferMinutes
    );

  if (minutesBeforeFlight <= 0) {
    return {
      estimatedArrival,
      arrivesNextDay,
      minutesBeforeFlight,
      level: "critical",
      title: "Llegarías después de la salida de tu vuelo",
      message: `Con este shuttle llegarías a ${airport.code} a las ${estimatedArrival}, cuando tu vuelo sale a las ${flightTime}. Elige un horario más temprano.`,
      recommendedSlot,
    };
  }

  if (minutesBeforeFlight < airport.requiredBufferMinutes - 45) {
    return {
      estimatedArrival,
      arrivesNextDay,
      minutesBeforeFlight,
      level: "critical",
      title: "¡Alerta! Alto riesgo de perder tu vuelo",
      message: `Llegarías solo ${formatDuration(minutesBeforeFlight)} antes de tu vuelo. Para ${airport.code} debes estar al menos ${requiredHours} horas antes.`,
      recommendedSlot,
    };
  }

  if (minutesBeforeFlight < airport.requiredBufferMinutes) {
    return {
      estimatedArrival,
      arrivesNextDay,
      minutesBeforeFlight,
      level: "warning",
      title: "Horario muy justo para el aeropuerto",
      message: `Llegarías ${formatDuration(minutesBeforeFlight)} antes de tu vuelo. Para ${airport.code} se recomiendan mínimo ${requiredHours} horas de anticipación.`,
      recommendedSlot,
    };
  }

  return {
    estimatedArrival,
    arrivesNextDay,
    minutesBeforeFlight,
    level: "optimal",
    title: `Margen seguro (${formatDuration(minutesBeforeFlight)} antes del vuelo)`,
    message: `Llegas a ${airport.code} aprox. a las ${estimatedArrival}, cumpliendo las ${requiredHours} horas recomendadas.`,
  };
}

export interface LuggageRecommendation {
  shouldRecommendPrivate: boolean;
  reason: string;
}

export function evaluateLuggageRecommendation(
  luggage: LuggageCounts,
  totalPassengers: number,
  serviceType: "shared" | "private"
): LuggageRecommendation {
  if (serviceType === "private") {
    return { shouldRecommendPrivate: false, reason: "" };
  }

  const largeBags = luggage.checked + luggage.oversized;
  if (luggage.oversized >= 1) {
    return {
      shouldRecommendPrivate: true,
      reason:
        "Llevas equipaje especial o sobredimensionado. Te recomendamos un Traslado Privado (SUV o Van) para garantizar espacio y comodidad.",
    };
  }

  if (largeBags > Math.max(2, totalPassengers * 1.5) || largeBags >= 5) {
    return {
      shouldRecommendPrivate: true,
      reason: `Llevas ${largeBags} maletas grandes. En servicio compartido el espacio de cajuela es limitado; te recomendamos cambiar a Traslado Privado.`,
    };
  }

  return { shouldRecommendPrivate: false, reason: "" };
}

export interface VehicleOption {
  id: VehicleType;
  label: string;
  subtitle: string;
  maxPassengers: number;
  maxLargeBags: number;
  surchargeUsd: number;
}

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    id: "sedan",
    label: "Sedán",
    subtitle: "Cómodo para viajes ligeros",
    maxPassengers: 2,
    maxLargeBags: 2,
    surchargeUsd: 0,
  },
  {
    id: "suv",
    label: "SUV",
    subtitle: "Mayor amplitud y equipaje",
    maxPassengers: 4,
    maxLargeBags: 4,
    surchargeUsd: 35,
  },
  {
    id: "van",
    label: "Van",
    subtitle: "Ideal para grupos y familias",
    maxPassengers: 8,
    maxLargeBags: 8,
    surchargeUsd: 70,
  },
];

export function getVehicleOption(vehicleType?: VehicleType): VehicleOption {
  return (
    VEHICLE_OPTIONS.find((v) => v.id === vehicleType) ?? VEHICLE_OPTIONS[0]
  );
}

export function getRecommendedVehicle(
  totalPassengers: number,
  luggage: LuggageCounts
): VehicleType {
  const largeBags = luggage.checked + luggage.oversized;
  if (totalPassengers > 4 || largeBags > 4) return "van";
  if (totalPassengers > 2 || largeBags > 2 || luggage.oversized >= 1) {
    return "suv";
  }
  return "sedan";
}

export interface FareBreakdown {
  baseUsd: number;
  luggageExtraUsd: number;
  totalUsd: number;
  note: string;
}

export function calculateFare(booking: BookingState): FareBreakdown {
  const airport = AIRPORTS[booking.airport];
  const payingPassengers = Math.max(1, booking.adults + booking.minors);
  const legMultiplier = booking.tripMode === "round_trip" ? 2 : 1;
  const tripSuffix = booking.tripMode === "round_trip" ? " · Ida y vuelta" : "";
  const luggageExtraUsd = booking.luggage.oversized * 15 * legMultiplier;

  if (booking.serviceType === "private" || !airport.supportsShared) {
    const vehicle = getVehicleOption(booking.vehicleType);
    const singleLegUsd = airport.privatePriceUsd + vehicle.surchargeUsd;
    const baseUsd = singleLegUsd * legMultiplier;
    return {
      baseUsd,
      luggageExtraUsd,
      totalUsd: baseUsd + luggageExtraUsd,
      note: `Vehículo privado · ${vehicle.label} (hasta ${vehicle.maxPassengers} pax)${tripSuffix}`,
    };
  }

  const billableSeats = Math.max(payingPassengers, airport.sharedMinPassengers);
  const baseUsd = billableSeats * airport.sharedPriceUsd * legMultiplier;
  const note =
    booking.airport === "MEX" && payingPassengers < 2
      ? `Ruta compartida MEX requiere mínimo 2 asientos ($${airport.sharedPriceUsd} USD c/u)${tripSuffix}`
      : `${payingPassengers} ${payingPassengers === 1 ? "pasajero" : "pasajeros"} × $${airport.sharedPriceUsd} USD${tripSuffix}`;

  return {
    baseUsd,
    luggageExtraUsd,
    totalUsd: baseUsd + luggageExtraUsd,
    note,
  };
}
