import type { PollarClient } from "@pollar/core";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function getAccessToken(client: PollarClient) {
  const auth = client.getAuthState();
  return auth.step === "authenticated" ? auth.session.token.accessToken : null;
}

async function send(client: PollarClient, path: string, body: unknown) {
  const token = getAccessToken(client);
  if (!token) throw new ApiError("Inicia sesión para continuar.", 401);
  try {
    return await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body ?? {}),
    });
  } catch {
    throw new ApiError(
      "No pudimos conectar con Renova. Revisa tu conexión e inténtalo de nuevo.",
      0,
    );
  }
}

/** Llama al backend con la sesión de Pollar. Si el token venció, lo renueva una vez. */
export async function postToApi<T>(
  client: PollarClient,
  path: string,
  body?: unknown,
): Promise<T> {
  let response = await send(client, path, body);
  if (response.status === 401) {
    await client.refresh().catch(() => undefined);
    response = await send(client, path, body);
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "Algo salió mal. Inténtalo de nuevo.";
    throw new ApiError(message, response.status);
  }
  return data as T;
}
