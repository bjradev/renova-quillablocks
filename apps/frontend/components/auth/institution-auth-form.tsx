"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  RiBuilding2Line,
  RiCheckLine,
  RiGlobalLine,
  RiLockPasswordLine,
  RiMailLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { LinkButton } from "@/components/base/buttons/link-button";
import { Input } from "@/components/base/input/input";
import { RenovaLogo } from "@/components/brand/renova-logo";

export type InstitutionAuthMode = "login" | "register";

export interface InstitutionAuthFormProps {
  mode: InstitutionAuthMode;
}

export function InstitutionAuthForm({ mode }: InstitutionAuthFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const isRegister = mode === "register";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="flex w-full max-w-md flex-col border-none rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs sm:p-8">

      <div className="flex flex-col gap-1.5">
        <h1 className="text-title-2-medium text-text-primary">
          {isRegister
            ? "Registrar institución ambiental"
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
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {isRegister ? (
            <>
              <Input
                name="institutionName"
                label="Nombre de la institución"
                placeholder="Ej. Fundación Caribe Vivo"
                leadingIcon={RiBuilding2Line}
                autoComplete="organization"
                isRequired
              />
              <Input
                name="website"
                label="Sitio web o registro oficial"
                type="url"
                placeholder="https://institucion.org"
                leadingIcon={RiGlobalLine}
                isRequired
              />
            </>
          ) : null}

          <Input
            name="email"
            label="Correo institucional"
            type="email"
            placeholder="contacto@institucion.org"
            leadingIcon={RiMailLine}
            autoComplete="email"
            isRequired
          />

          <Input
            name="password"
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            leadingIcon={RiLockPasswordLine}
            autoComplete={isRegister ? "new-password" : "current-password"}
            hint={
              isRegister
                ? "Solo instituciones ambientales aprobadas por Renova pueden publicar campañas."
                : undefined
            }
            isRequired
          />

          <Button type="submit" variant="primary" className="w-full">
            {isRegister ? "Enviar a revisión de Renova" : "Iniciar sesión"}
          </Button>
        </form>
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
