"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function AuthGate() {
  const {
    authModalOpen,
    authModalMode,
    authModalReason,
    closeAuthModal,
    register,
    login,
  } = useAuth();

  const [mode, setMode] = useState<"register" | "login">(authModalMode);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (authModalOpen) {
      setMode(authModalMode);
      setError("");
    }
  }, [authModalOpen, authModalMode]);

  if (!authModalOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    if (mode === "register") {
      if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
        setError("Completa tu nombre, apellido y teléfono para crear tu cuenta.");
        return;
      }
      if (password.length < 4) {
        setError("Tu contraseña debe tener al menos 4 caracteres.");
        return;
      }
      const res = register({
        firstName,
        lastName,
        phone,
        email,
        password,
      });
      if (!res.ok && res.error) {
        setError(res.error);
      }
      return;
    }

    const res = login(email, password);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Cerrar ventana"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 pr-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            Cuenta BajíoGo
          </p>
          <h2
            id="auth-dialog-title"
            className="mt-1 text-xl font-bold tracking-tight text-ink"
          >
            {mode === "register"
              ? "Crea tu cuenta nueva"
              : "Inicia sesión en tu cuenta"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {authModalReason ||
              (mode === "register"
                ? "Guarda tus datos y consulta todas tus reservas desde tu perfil."
                : "Accede para ver tu perfil y gestionar tus reservas.")}
          </p>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          className="mb-6 grid grid-cols-2 rounded-xl border border-border bg-canvas p-1 text-sm font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded-lg py-2 transition-colors duration-150 ${
              mode === "register"
                ? "bg-surface text-brand shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Crear cuenta
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-lg py-2 transition-colors duration-150 ${
              mode === "login"
                ? "bg-surface text-brand shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Iniciar sesión
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Nombre"
                    className="ui-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Apellido"
                    className="ui-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+52 415 123 4567"
                  className="ui-field"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Correo electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@correo.com"
              className="ui-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="ui-field"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-1 h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:bg-brand-active"
          >
            {mode === "register"
              ? "Crear cuenta y continuar"
              : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}
