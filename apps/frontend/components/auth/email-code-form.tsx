"use client";

import { useState } from "react";
import { RiMailCheckLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner } from "@/components/base/spinner/spinner";

export interface EmailCodeFormProps {
  email: string;
  pending: boolean;
  pendingLabel: string;
  submitLabel: string;
  error: string | null;
  onSubmit: (code: string) => void;
  onResend: () => void;
  onBack: () => void;
}

export function EmailCodeForm({
  email,
  pending,
  pendingLabel,
  submitLabel,
  error,
  onSubmit,
  onResend,
  onBack,
}: EmailCodeFormProps) {
  const [code, setCode] = useState("");

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || !code) return;
        onSubmit(code);
      }}
    >
      <p className="rounded-2xl bg-background-secondary-default px-3.5 py-3 text-body-2-regular text-text-secondary">
        Enviamos un código de 6 dígitos a{" "}
        <span className="font-medium text-text-primary">{email}</span>.
      </p>
      <Input
        name="code"
        label="Código de verificación"
        hint="Revisa tu bandeja principal o correo no deseado."
        placeholder="000000"
        leadingIcon={RiMailCheckLine}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        isRequired
        inputClassName="tracking-[0.2em] font-medium tabular-nums"
        value={code}
        onChange={(value) => setCode(value.replace(/\s/g, ""))}
        isInvalid={Boolean(error)}
        errorMessage={error ?? undefined}
      />
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={!code}
        leadingIcon={pending ? ButtonSpinner : undefined}
        aria-busy={pending || undefined}
      >
        {pending ? pendingLabel : submitLabel}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Button
          type="button"
          variant="ghost"
          size="small"
          disabled={pending}
          onClick={onBack}
        >
          Cambiar correo
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="small"
          disabled={pending}
          onClick={() => {
            setCode("");
            onResend();
          }}
        >
          Enviar otro código
        </Button>
      </div>
    </form>
  );
}
