import type { PollarClient } from "@pollar/core";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const OFFLINE_MESSAGE =
  "No pudimos conectar con Renova. Revisa tu conexión e inténtalo de nuevo.";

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

type ApiMethod = "GET" | "POST" | "PUT" | "DELETE";

async function send(
  client: PollarClient,
  method: ApiMethod,
  path: string,
  body: unknown,
) {
  const token = getAccessToken(client);
  if (!token) throw new ApiError("Inicia sesión para continuar.", 401);
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        // Con archivos, el navegador pone el tipo y su separador.
        ...(body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
      },
      ...(method === "GET"
        ? {}
        : {
            body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
          }),
    });
  } catch {
    throw new ApiError(OFFLINE_MESSAGE, 0);
  }
}

async function readResponse<T>(response: Response): Promise<T> {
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

/** Lecturas públicas: no necesitan sesión. */
export async function getPublic<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`);
  } catch {
    throw new ApiError(OFFLINE_MESSAGE, 0);
  }
  return readResponse<T>(response);
}

/** Llama al backend con la sesión de Pollar. Si el token venció, lo renueva una vez. */
async function callApi<T>(
  client: PollarClient,
  method: ApiMethod,
  path: string,
  body?: unknown,
): Promise<T> {
  let response = await send(client, method, path, body);
  if (response.status === 401) {
    await client.refresh().catch(() => undefined);
    response = await send(client, method, path, body);
  }
  return readResponse<T>(response);
}

export function getFromApi<T>(client: PollarClient, path: string) {
  return callApi<T>(client, "GET", path);
}

export function deleteFromApi(client: PollarClient, path: string) {
  return callApi<null>(client, "DELETE", path);
}

export function postToApi<T>(client: PollarClient, path: string, body?: unknown) {
  return callApi<T>(client, "POST", path, body);
}

export function putToApi<T>(client: PollarClient, path: string, body?: unknown) {
  return callApi<T>(client, "PUT", path, body);
}
