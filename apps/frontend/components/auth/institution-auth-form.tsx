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
    <div className="flex w-full max-w-md flex-col border-none rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-none sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-title-2-medium text-text-primary">
          {isRegister
            ? "Registrar fundación u organización"
            : "Entrar a Renova"}
        </h1>
        <p className="text-body-regular text-text-secondary">
          {isRegister
            ? "Inicia tu capacitación con Renova y obtén el Sello Renova para cargar campañas ambientales."
            : "Usa tu correo para donar o para gestionar tu organización. Si es tu primera vez, creamos tu cuenta y tu billetera."}
        </p>
      </div>

      {isRegister ? <InstitutionRegisterForm /> : <InstitutionLoginForm />}

      <p className="mt-6 text-center text-body-regular text-text-secondary">
        {isRegister ? "¿Ya tienes cuenta?" : "¿Representas una organización?"}{" "}
        <LinkButton
          href={isRegister ? "/iniciar-sesion" : "/registro"}
          variant="primary"
          size="medium"
        >
          {isRegister ? "Iniciar sesión" : "Registrar organización"}
        </LinkButton>
      </p>

      <p className="mt-3 text-center">
        <Link
          href="/organizaciones"
          className="rounded-sm text-body-medium text-text-secondary underline-offset-3 outline-none transition-colors duration-150 hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          Volver a organizaciones
        </Link>
      </p>
    </div>
  );
}
