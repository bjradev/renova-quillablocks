/** Explica por qué no se firmó o envió una operación. */
export function explainSigningError(code = "", details = ""): string {
  const cause = `${code} ${details}`;
  if (/declin|reject|denied|cancel/i.test(cause)) return "Cancelaste la firma.";
  if (code === "SDK_WALLET_NOT_READY") {
    return "Tu wallet todavía se está creando. Espera unos segundos e inténtalo de nuevo.";
  }
  if (/insufficient_?fee|low_?reserve/i.test(cause)) {
    return "Tu wallet necesita un poco de XLM para pagar la comisión de la red.";
  }
  if (/insufficient_?balance|underfunded|balance/i.test(cause)) {
    return "Tu wallet no tiene saldo suficiente para completar la operación.";
  }
  return "No pudimos firmar la operación. Inténtalo de nuevo.";
}
