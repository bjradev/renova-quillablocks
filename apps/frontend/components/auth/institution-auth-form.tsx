"use client";

import { useState } from "react";
import Link from "next/link";
import { RiCheckLine } from "@remixicon/react";
import { LinkButton } from "@/components/base/buttons/link-button";
import { InstitutionLoginForm } from "@/components/auth/institution-login-form";
import { InstitutionRegisterForm } from "@/components/auth/institution-register-form";

export type InstitutionAuthMode = "login" | "register";

export interface InstitutionAuthFormProps {
  mode: InstitutionAuthMode;
}

export function InstitutionAuthForm({ mode }: InstitutionAuthFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const isRegister = mode === "register";

  return (
    <div className="flex w-full max-w-md flex-col border-none rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-title-2-medium text-text-primary">
          {isRegister
            ? "Registrar fundación o institución"
            : "Acceso para instituciones"}
        </h1>
        <p className="text-body-regular text-text-secondary">
          {isRegister
            ? "Inicia tu capacitación con Renova y obtén el Sello Renova para cargar campañas ambientales."
            : "Inicia sesión para gestionar tus campañas ambientales con Sello Renova."}
        </p>
      </div>

      {submitted ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-6 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-button-ghost-background text-button-ghost-foreground">
            <RiCheckLine className="size-6" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              {isRegister ? "Solicitud registrada" : "Acceso verificado"}
            </h2>
            <p className="text-body-regular text-text-secondary">
              {isRegister
                ? "Tu institución quedó en cola de verificación. El equipo de Renova validará tu cuenta para habilitar la carga de campañas."
                : "Cuando el backend de autenticación esté conectado, entrarás directo al panel de campañas."}
            </p>
          </div>
          <LinkButton href="/" variant="secondary" size="small">
            Volver al inicio
          </LinkButton>
        </div>
      ) : isRegister ? (
        <InstitutionRegisterForm onSuccess={() => setSubmitted(true)} />
      ) : (
        <InstitutionLoginForm onSuccess={() => setSubmitted(true)} />
      )}

      <p className="mt-6 text-center text-body-regular text-text-secondary">
        {isRegister ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <LinkButton
          href={isRegister ? "/iniciar-sesion" : "/registro"}
          variant="primary"
          size="medium"
        >
          {isRegister ? "Iniciar sesión" : "Registrar institución"}
        </LinkButton>
      </p>

      <p className="mt-3 text-center">
        <Link
          href="/instituciones"
          className="rounded-sm text-body-medium text-text-secondary underline-offset-3 outline-none transition-colors duration-150 hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          Volver a instituciones
        </Link>
      </p>
    </div>
  );
}
