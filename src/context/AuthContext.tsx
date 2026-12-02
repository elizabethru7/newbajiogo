"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BookingState,
  SavedReservation,
  StoredUser,
  UserProfile,
} from "@/types/booking";

const USERS_KEY = "bajiogo_users_v1";
const SESSION_KEY = "bajiogo_session_v1";
const RESERVATIONS_KEY = "bajiogo_reservations_v1";

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  hydrated: boolean;
  reservations: SavedReservation[];
  authModalOpen: boolean;
  authModalMode: "login" | "register";
  authModalReason?: string;
  openAuthModal: (mode?: "login" | "register", reason?: string) => void;
  closeAuthModal: () => void;
  register: (data: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    password: string;
  }) => AuthResult;
  login: (email: string, password: string) => AuthResult;
  logout: () => void;
  updateProfile: (updates: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => void;
  addReservation: (
    booking: BookingState,
    estimatedArrival: string,
    totalUsd: number,
    returnEstimatedArrival?: string
  ) => SavedReservation | null;
  cancelReservation: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [allReservations, setAllReservations] = useState<SavedReservation[]>(
    []
  );
  const [hydrated, setHydrated] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">(
    "register"
  );
  const [authModalReason, setAuthModalReason] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    const sessionEmail = localStorage.getItem(SESSION_KEY);
    const users = readJson<StoredUser[]>(USERS_KEY, []);
    const storedReservations = readJson<SavedReservation[]>(
      RESERVATIONS_KEY,
      []
    );
    setAllReservations(storedReservations);

    if (sessionEmail) {
      const found = users.find(
        (u) => u.email.toLowerCase() === sessionEmail.toLowerCase()
      );
      if (found) {
        setUser({
          firstName: found.firstName,
          lastName: found.lastName,
          phone: found.phone,
          email: found.email,
        });
      }
    }
    setHydrated(true);
  }, []);

  const openAuthModal = useCallback(
    (mode: "login" | "register" = "register", reason?: string) => {
      setAuthModalMode(mode);
      setAuthModalReason(reason);
      setAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(undefined);
  }, []);

  const register = useCallback(
    (data: {
      firstName: string;
      lastName: string;
      phone: string;
      email: string;
      password: string;
    }): AuthResult => {
      const email = data.email.trim().toLowerCase();
      const users = readJson<StoredUser[]>(USERS_KEY, []);

      if (users.some((u) => u.email.toLowerCase() === email)) {
        return {
          ok: false,
          error:
            "Ya existe una cuenta con ese correo. Cambia a 'Iniciar sesión'.",
        };
      }

      const newUser: StoredUser = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone: data.phone.trim(),
        email,
        password: data.password,
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUser];
      localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
      localStorage.setItem(SESSION_KEY, email);

      setUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        phone: newUser.phone,
        email: newUser.email,
        isFirstTime: true,
      });
      setAuthModalOpen(false);
      setAuthModalReason(undefined);
      return { ok: true };
    },
    []
  );

  const login = useCallback((emailInput: string, password: string): AuthResult => {
    const email = emailInput.trim().toLowerCase();
    const users = readJson<StoredUser[]>(USERS_KEY, []);
    const found = users.find((u) => u.email.toLowerCase() === email);

    if (!found) {
      return {
        ok: false,
        error:
          "No encontramos una cuenta con ese correo. Crea una cuenta nueva si es tu primera vez.",
      };
    }

    if (found.password !== password) {
      return { ok: false, error: "La contraseña no coincide. Intenta de nuevo." };
    }

    localStorage.setItem(SESSION_KEY, found.email);
    setUser({
      firstName: found.firstName,
      lastName: found.lastName,
      phone: found.phone,
      email: found.email,
      isFirstTime: false,
    });
    setAuthModalOpen(false);
    setAuthModalReason(undefined);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates: { firstName: string; lastName: string; phone: string }) => {
      if (!user) return;
      const users = readJson<StoredUser[]>(USERS_KEY, []);
      const nextUsers = users.map((u) =>
        u.email.toLowerCase() === user.email.toLowerCase()
          ? {
              ...u,
              firstName: updates.firstName.trim(),
              lastName: updates.lastName.trim(),
              phone: updates.phone.trim(),
            }
          : u
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
      setUser({
        ...user,
        firstName: updates.firstName.trim(),
        lastName: updates.lastName.trim(),
        phone: updates.phone.trim(),
      });
    },
    [user]
  );

  const addReservation = useCallback(
    (
      booking: BookingState,
      estimatedArrival: string,
      totalUsd: number,
      returnEstimatedArrival?: string
    ): SavedReservation | null => {
      if (!user) return null;
      const code = `BG-${Math.floor(100000 + Math.random() * 900000)}`;
      const entry: SavedReservation = {
        ...booking,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        code,
        userEmail: user.email,
        estimatedArrival,
        returnEstimatedArrival,
        totalUsd,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };

      const next = [entry, ...allReservations];
      setAllReservations(next);
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(next));
      return entry;
    },
    [user, allReservations]
  );

  const cancelReservation = useCallback(
    (id: string) => {
      const next = allReservations.map((r) =>
        r.id === id ? { ...r, status: "cancelled" as const } : r
      );
      setAllReservations(next);
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(next));
    },
    [allReservations]
  );

  const reservations = useMemo(() => {
    if (!user) return [];
    return allReservations.filter(
      (r) => r.userEmail.toLowerCase() === user.email.toLowerCase()
    );
  }, [allReservations, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      hydrated,
      reservations,
      authModalOpen,
      authModalMode,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      register,
      login,
      logout,
      updateProfile,
      addReservation,
      cancelReservation,
    }),
    [
      user,
      hydrated,
      reservations,
      authModalOpen,
      authModalMode,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      register,
      login,
      logout,
      updateProfile,
      addReservation,
      cancelReservation,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
