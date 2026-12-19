"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import {
  AFFILIATE_PRODUCTS,
  formatPoints,
  type AffiliateProduct,
} from "@/lib/institution-points";
import { redeemAffiliateProduct } from "@/lib/points-store";

export function InstitutionAffiliateStore({
  institutionId,
  balance,
}: {
  institutionId: string;
  balance: number;
}) {
  const [selected, setSelected] = useState<AffiliateProduct | null>(null);
  const [error, setError] = useState<string | null>(null);

  function confirmRedeem() {
    if (!selected) return;
    try {
      redeemAffiliateProduct(institutionId, selected.id);
      setError(null);
      setSelected(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No se pudo completar el canje.",
      );
    }
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {AFFILIATE_PRODUCTS.map((product) => {
          const canRedeem = balance >= product.pointsCost;
          return (
            <li
              key={product.id}
              className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 className="text-headline-semibold text-text-primary">
                    {product.name}
                  </h3>
                  <p className="text-caption-1-medium text-text-secondary">
                    {product.partner}
                  </p>
                </div>
                <Chip variant="caption" color="soft">
                  {formatPoints(product.pointsCost)}
                </Chip>
              </div>
              <p className="text-body-regular text-text-secondary">
                {product.description}
              </p>
              <Button
                className="w-fit"
                variant={canRedeem ? "primary" : "secondary"}
                disabled={!canRedeem}
                onClick={() => {
                  setError(null);
                  setSelected(product);
                }}
              >
                {canRedeem ? "Canjear" : "Puntos insuficientes"}
              </Button>
            </li>
          );
        })}
      </ul>

      {selected ? (
        <Modal isOpen onOpenChange={(open) => !open && setSelected(null)}>
          {({ close }) => (
            <>
              <ModalHeader
                title={`Canjear ${selected.name}`}
                description={`${selected.partner} · ${formatPoints(selected.pointsCost)}`}
                closeLabel="Cerrar canje"
              />
              <ModalBody className="flex flex-col gap-2">
                <p>{selected.description}</p>
                <p className="tabular-nums">
                  Saldo después del canje:{" "}
                  {formatPoints(balance - selected.pointsCost)}
                </p>
                {error ? (
                  <p className="text-body-regular text-text-error-primary" role="alert">
                    {error}
                  </p>
                ) : null}
              </ModalBody>
              <ModalFooter>
                <Button variant="secondary" onClick={close}>
                  Cancelar
                </Button>
                <Button onClick={confirmRedeem}>Confirmar canje</Button>
              </ModalFooter>
            </>
          )}
        </Modal>
      ) : null}
    </>
  );
}
