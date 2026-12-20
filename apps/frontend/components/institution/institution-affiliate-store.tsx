"use client";

import { useState } from "react";
import { usePollar } from "@pollar/react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { Notification } from "@/components/base/notification/notification";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { InstitutionAffiliateProductCard } from "@/components/institution/institution-affiliate-product-card";
import {
  formatPoints,
  redeemProduct,
  type AffiliateProduct,
} from "@/lib/institution-points";

type StoreFilter = "all" | "affordable";

export function InstitutionAffiliateStore({
  products: catalog,
  balance,
}: {
  products: AffiliateProduct[];
  balance: number;
}) {
  const { getClient } = usePollar();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<StoreFilter>("all");
  const [selected, setSelected] = useState<AffiliateProduct | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const products = catalog.filter(
    (product) => filter === "all" || balance >= product.pointsCost,
  );

  async function confirmRedeem() {
    if (!selected || pending) return;
    setPending(true);
    try {
      await redeemProduct(getClient(), selected.id);
      await queryClient.invalidateQueries({ queryKey: ["points"] });
      setSuccess(
        `Canjeaste ${selected.name} con ${selected.partner}. El aliado recibe el pedido.`,
      );
      setError(null);
      setSelected(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No se pudo completar el canje.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {success ? (
        <Notification
          status="success"
          title="Canje confirmado"
          description={success}
          closeLabel="Cerrar aviso"
          onDismiss={() => setSuccess(null)}
        />
      ) : null}

      <div className="flex justify-end">
        <SegmentedControl
          aria-label="Filtrar productos"
          selectedKeys={[filter]}
          onSelectionChange={(keys) => {
            const next = Array.from(keys)[0] as StoreFilter | undefined;
            if (next) setFilter(next);
          }}
        >
          <SegmentedControlItem id="all">Todos</SegmentedControlItem>
          <SegmentedControlItem id="affordable">Puedo canjear</SegmentedControlItem>
        </SegmentedControl>
      </div>

      {products.length === 0 ? (
        <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <p className="text-body-regular text-text-secondary">
            Aún no hay productos que puedas canjear con tu saldo actual.
          </p>
        </section>
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
          {products.map((product) => (
            <InstitutionAffiliateProductCard
              key={product.id}
              product={product}
              balance={balance}
              onRedeem={(next) => {
                setError(null);
                setSelected(next);
              }}
            />
          ))}
        </ul>
      )}

      {selected ? (
        <Modal
          isOpen
          onOpenChange={(open) => {
            if (!open && !pending) {
              setSelected(null);
              setError(null);
            }
          }}
        >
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
                  Saldo actual: {formatPoints(balance)}
                </p>
                <p className="tabular-nums">
                  Saldo después del canje:{" "}
                  {formatPoints(balance - selected.pointsCost)}
                </p>
                {error ? (
                  <p
                    className="text-body-regular text-text-error-primary"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
              </ModalBody>
              <ModalFooter>
                <Button variant="secondary" disabled={pending} onClick={close}>
                  Cancelar
                </Button>
                <Button
                  leadingIcon={pending ? ButtonSpinner : undefined}
                  aria-busy={pending || undefined}
                  onClick={() => void confirmRedeem()}
                >
                  {pending ? "Canjeando" : "Confirmar canje"}
                </Button>
              </ModalFooter>
            </>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
