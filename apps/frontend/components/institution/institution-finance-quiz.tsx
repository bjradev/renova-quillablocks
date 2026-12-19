"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";

const QUESTIONS = [
  {
    id: "separate-funds",
    prompt: "¿Cómo deben manejarse las donaciones de una campaña?",
    answer: "separate",
    options: [
      {
        value: "mix",
        title: "Mezclarlas con los gastos diarios de la institución",
      },
      {
        value: "separate",
        title: "Separarlas y usarlas solo para la meta y los entregables aprobados",
      },
      {
        value: "cash",
        title: "Retirarlas en efectivo sin registrar el destino",
      },
    ],
  },
  {
    id: "evidence",
    prompt: "¿Qué se necesita para rendir cuentas de un gasto?",
    answer: "evidence",
    options: [
      {
        value: "memory",
        title: "Un resumen verbal al final del proyecto",
      },
      {
        value: "evidence",
        title: "Factura o soporte, fecha, monto y relación con un entregable",
      },
      {
        value: "none",
        title: "Nada, si el gasto fue menor",
      },
    ],
  },
  {
    id: "milestones",
    prompt: "¿Cuándo se puede pedir el siguiente desembolso?",
    answer: "milestone",
    options: [
      {
        value: "anytime",
        title: "Cuando la institución lo necesite, sin reportar avance",
      },
      {
        value: "milestone",
        title: "Cuando se cumpla el hito de pago y se publiquen las evidencias",
      },
      {
        value: "end",
        title: "Solo al terminar, aunque haya hitos intermedios",
      },
    ],
  },
] as const;

export interface InstitutionFinanceQuizProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onPassed: () => void;
}

export function InstitutionFinanceQuiz({
  isOpen,
  onOpenChange,
  onPassed,
}: InstitutionFinanceQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);

  const allAnswered = QUESTIONS.every((question) => answers[question.id]);

  function handleSubmit() {
    const passed = QUESTIONS.every(
      (question) => answers[question.id] === question.answer,
    );
    if (!passed) {
      setFailed(true);
      return;
    }
    onPassed();
    onOpenChange(false);
    setAnswers({});
    setFailed(false);
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalHeader
        title="Evaluación de finanzas y fondos"
        description="Renova necesita confirmar que tu equipo sabe administrar donaciones antes de aprobar la institución."
      />
      <ModalBody className="flex flex-col gap-5">
        {QUESTIONS.map((question, index) => (
          <div key={question.id} className="flex flex-col gap-2">
            <p className="text-body-medium text-text-primary">
              {index + 1}. {question.prompt}
            </p>
            <RadioGroup
              aria-label={question.prompt}
              value={answers[question.id] ?? ""}
              onChange={(value) => {
                setFailed(false);
                setAnswers((current) => ({ ...current, [question.id]: value }));
              }}
            >
              {question.options.map((option) => (
                <Radio key={option.value} value={option.value}>
                  {option.title}
                </Radio>
              ))}
            </RadioGroup>
          </div>
        ))}
        {failed ? (
          <p className="text-body-regular text-text-secondary">
            Revisa las respuestas. La aprobación exige acertar las tres preguntas
            sobre manejo de fondos.
          </p>
        ) : null}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button disabled={!allAnswered} onClick={handleSubmit}>
          Enviar evaluación
        </Button>
      </ModalFooter>
    </Modal>
  );
}
