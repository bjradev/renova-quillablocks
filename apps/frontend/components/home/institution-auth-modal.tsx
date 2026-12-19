"use client";

import { useState, type FormEvent } from "react";
import {
  RiBuilding2Line,
  RiCheckLine,
  RiGlobalLine,
  RiLockPasswordLine,
  RiMailLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";

export type InstitutionAuthMode = "login" | "register";

export interface InstitutionAuthModalProps {
  isOpen: boolean;
  mode: InstitutionAuthMode;
  onModeChange: (mode: InstitutionAuthMode) => void;
  onClose: () => void;
}

export function InstitutionAuthModal({
  isOpen,
  mode,
  onModeChange,
  onClose,
}: InstitutionAuthModalProps) {
  const [submitted, setSubmitted] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSubmitted(false);
      onClose();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const isRegister = mode === "register";

  return (
    <Modal isOpen={isOpen} onOpenChange={handleOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            icon={RiShieldCheckLine}
            title={
              isRegister
                ? "Registrar institución ambiental"
                : "Acceso para instituciones"
            }
            description={
              isRegister
                ? "Inicia tu capacitación con Renova y obtén el Sello Renova para cargar campañas ambientales."
                : "Inicia sesión para gestionar tus campañas ambientales con Sello Renova."
            }
            closeLabel="Cerrar acceso institucional"
          >
            <div className="pt-3">
              <SegmentedControl
                aria-label="Tipo de acceso institucional"
                selectedKeys={[mode]}
                onSelectionChange={(keys) => {
                  const next = Array.from(keys)[0] as InstitutionAuthMode | undefined;
                  if (next) {
                    setSubmitted(false);
                    onModeChange(next);
                  }
                }}
              >
                <SegmentedControlItem id="login">Iniciar sesión</SegmentedControlItem>
                <SegmentedControlItem id="register">Crear cuenta</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </ModalHeader>

          <ModalBody>
            {submitted ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-6 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-button-ghost-background text-button-ghost-foreground">
                  <RiCheckLine className="size-6" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-headline-semibold text-text-primary">
                    {isRegister ? "Solicitud registrada" : "Acceso verificado"}
                  </h3>
                  <p className="text-body-regular text-text-secondary">
                    {isRegister
                      ? "Tu institución quedó en cola de verificación. El equipo de Renova validará tu cuenta para habilitar la carga de campañas."
                      : "Cuando el backend de autenticación esté conectado, entrarás directo al panel de campañas."}
                  </p>
                </div>
              </div>
            ) : (
              <form
                id="institution-auth-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 pt-1"
              >
                {isRegister ? (
                  <>
                    <Input
                      label="Nombre de la institución"
                      placeholder="Ej. Fundación Caribe Vivo"
                      leadingIcon={RiBuilding2Line}
                      isRequired
                    />
                    <Input
                      label="Sitio web o registro oficial"
                      type="url"
                      placeholder="https://institucion.org"
                      leadingIcon={RiGlobalLine}
                      isRequired
                    />
                  </>
                ) : null}

                <Input
                  label="Correo institucional"
                  type="email"
                  placeholder="contacto@institucion.org"
                  leadingIcon={RiMailLine}
                  isRequired
                />

                <Input
                  label="Contraseña"
                  type="password"
                  placeholder="••••••••"
                  leadingIcon={RiLockPasswordLine}
                  hint={
                    isRegister
                      ? "Solo instituciones ambientales aprobadas por Renova pueden publicar campañas."
                      : undefined
                  }
                  isRequired
                />
              </form>
            )}
          </ModalBody>

          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              {submitted ? "Cerrar" : "Cancelar"}
            </Button>
            {!submitted ? (
              <Button type="submit" form="institution-auth-form" variant="primary">
                {isRegister ? "Enviar a revisión de Renova" : "Iniciar sesión"}
              </Button>
            ) : null}
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
