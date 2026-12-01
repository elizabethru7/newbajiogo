"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Ticket, User } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const pathname = usePathname();
  const { user, reservations, openAuthModal, logout } = useAuth();

  const activeCount = reservations.filter(
    (r) => r.status === "confirmed"
  ).length;

  return (
    <>
      <AuthGate />
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg py-1 transition-opacity duration-150 hover:opacity-90"
          >
            <span className="text-2xl font-bold tracking-tight text-white">
              BajíoGo
            </span>
            <span className="hidden h-4 w-px bg-white/25 sm:inline-block" />
            <span className="hidden text-xs font-medium text-white/75 sm:inline">
              San Miguel de Allende
            </span>
          </Link>

          {/* Clean Navigation (No BJX/QRO/MEX/GDL) */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-1.5 sm:gap-2"
          >
            <Link
              href="/"
              className={`inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold transition-colors duration-150 ${
                pathname === "/"
                  ? "bg-white/15 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              Inicio
            </Link>

            {user ? (
              <>
                <Link
                  href="/perfil"
                  className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors duration-150 ${
                    pathname === "/perfil"
                      ? "bg-white text-brand"
                      : "bg-white/12 text-white hover:bg-white/20"
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Mi perfil</span>
                  {activeCount > 0 && (
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                        pathname === "/perfil"
                          ? "bg-brand text-white"
                          : "bg-white text-brand"
                      }`}
                    >
                      {activeCount}
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  aria-label="Cerrar sesión"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white/90 transition-colors duration-150 hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white/90 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Iniciar sesión</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="inline-flex h-9 items-center rounded-lg bg-white px-3.5 text-xs font-semibold text-brand transition-colors duration-150 hover:bg-slate-100 active:bg-slate-200"
                >
                  Crear cuenta
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
