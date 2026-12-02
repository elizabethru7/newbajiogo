export type AirportCode = "BJX" | "QRO" | "MEX" | "GDL";

export type TripDirection = "to_airport" | "from_airport";

export type TripMode = "one_way" | "round_trip";

export type ServiceType = "shared" | "private";

export type VehicleType = "sedan" | "suv" | "van";

export type PaymentMethod = "card" | "cash";

export type LuggageKey = "personal" | "carryOn" | "checked" | "oversized";

export interface LuggageCounts {
  personal: number;
  carryOn: number;
  checked: number;
  oversized: number;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  isFirstTime?: boolean;
}

export interface StoredUser extends UserProfile {
  password: string;
  createdAt: string;
}

export interface AirportConfig {
  code: AirportCode;
  name: string;
  city: string;
  durationMinutes: number;
  /** Minimum minutes before flight departure required at the airport */
  requiredBufferMinutes: number;
  supportsShared: boolean;
  sharedMinPassengers: number;
  sharedPriceUsd: number;
  privatePriceUsd: number;
  scheduleSlots: string[]; // HH:MM 24h format
}

export interface BookingState {
  tripMode: TripMode;
  direction: TripDirection;
  airport: AirportCode;
  serviceType: ServiceType;
  vehicleType: VehicleType;
  firstName: string;
  lastName: string;
  phone: string;
  adults: number;
  minors: number;
  infants: number;
  luggage: LuggageCounts;
  travelDate: string;
  airline: string;
  flightNumber: string;
  flightTime: string; // HH:MM
  shuttleTime: string; // HH:MM
  // Return leg (used when tripMode === "round_trip")
  returnDate: string;
  returnAirline: string;
  returnFlightNumber: string;
  returnFlightTime: string; // HH:MM
  returnShuttleTime: string; // HH:MM
  paymentMethod: PaymentMethod;
  pickupAddress: string;
}

export interface SavedReservation extends BookingState {
  id: string;
  code: string;
  userEmail: string;
  estimatedArrival: string;
  returnEstimatedArrival?: string;
  totalUsd: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
}

export type ScheduleAlertLevel = "optimal" | "warning" | "critical" | "neutral";

export interface ScheduleEvaluation {
  estimatedArrival: string;
  arrivesNextDay: boolean;
  minutesBeforeFlight: number | null;
  level: ScheduleAlertLevel;
  title: string;
  message: string;
  recommendedSlot?: string;
}
