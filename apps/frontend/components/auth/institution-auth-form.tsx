"use client";

import Link from "next/link";
import { LinkButton } from "@/components/base/buttons/link-button";
import { InstitutionLoginForm } from "@/components/auth/institution-login-form";
import { InstitutionRegisterForm } from "@/components/auth/institution-register-form";

export type InstitutionAuthMode = "login" | "register";

export interface InstitutionAuthFormProps {
  mode: InstitutionAuthMode;
}

export function InstitutionAuthForm({ mode }: InstitutionAuthFormProps) {
  const isRegister = mode === "register";

  return (
    <div className="flex w-full max-w-md flex-col bg-background-full p-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-title-1-semibold text-text-primary">
          {isRegister
            ? "Registrar fundación u organización"
            : "Entrar a Renova"}
        </h1>
        <p className="text-body-regular text-text-secondary">
          {isRegister
            ? "Inicia tu capacitación con Renova y obtén el Sello Renova para cargar campañas ambientales."
            : "Entra con tu correo o con tu wallet para donar. Si gestionas una organización, usa el correo con el que la registraste."}
        </p>
      </div>

      {isRegister ? <InstitutionRegisterForm /> : <InstitutionLoginForm />}

      <div className="mt-7 flex flex-col items-center gap-2.5 border-t border-separator-border pt-5 text-center">
        <p className="text-body-2-regular text-text-secondary">
          {isRegister ? "¿Ya tienes cuenta?" : "¿Representas una organización?"}{" "}
          <LinkButton
            href={isRegister ? "/iniciar-sesion" : "/registro"}
            variant="primary"
            size="small"
          >
            {isRegister ? "Iniciar sesión" : "Registrar organización"}
          </LinkButton>
        </p>

        <Link
          href="/organizaciones"
          className="rounded-sm text-body-2-medium text-text-secondary underline-offset-3 outline-none transition-colors duration-150 hover:text-text-primary hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          Volver a organizaciones
        </Link>
      </div>
    </div>
  );
}
