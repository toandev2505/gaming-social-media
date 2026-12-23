const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function cleanToken(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.replace(/^"+|"+$/g, "").trim();
  return trimmed || null;
}

function resolveAccountIdFromStorage(): string | null {
  if (typeof window === "undefined") return null;

  const direct =
    localStorage.getItem("leemed_account_id") ||
    sessionStorage.getItem("leemed_account_id");
  if (direct && direct.trim()) return direct.trim();

  const rawSession =
    localStorage.getItem("leemed_session") ||
    sessionStorage.getItem("leemed_session");
  if (!rawSession) return null;

  try {
    const parsed = JSON.parse(rawSession) as {
      accountId?: string | number;
      user?: { id?: string | number; accountId?: string | number };
    };
    const id =
      parsed?.accountId ?? parsed?.user?.accountId ?? parsed?.user?.id ?? null;
    return id != null ? String(id) : null;
  } catch {
    return null;
  }
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};

  const token = cleanToken(
    localStorage.getItem("leemed_access_token") ||
      sessionStorage.getItem("leemed_access_token")
  );

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const accountId = resolveAccountIdFromStorage();
  if (accountId) {
    headers["X-Account-Id"] = accountId;
  }

  return headers;
}

async function requestJson<TResponse>(
  path: string,
  init: RequestInit,
  fallbackMessage: string
): Promise<TResponse> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...(init.headers ?? {}),
    },
    credentials: "include",
    cache: "no-store",
  });

  if (res.status === 204 || res.status === 205) {
    return null as TResponse;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message || data?.detail || fallbackMessage;
    throw new ApiError(message, res.status);
  }

  return data as TResponse;
}

export function getJson<TResponse>(path: string): Promise<TResponse> {
  return requestJson<TResponse>(
    path,
    { method: "GET" },
    "Không thể tải dữ liệu từ máy chủ."
  );
}

export function postJson<TResponse, TBody>(
  path: string,
  body: TBody
): Promise<TResponse> {
  return requestJson<TResponse>(
    path,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
    "Yêu cầu thất bại. Vui lòng thử lại."
  );
}

export function putJson<TResponse, TBody>(
  path: string,
  body: TBody
): Promise<TResponse> {
  return requestJson<TResponse>(
    path,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
    "Cập nhật thất bại. Vui lòng thử lại."
  );
}

export function patchJson<TResponse, TBody>(
  path: string,
  body: TBody
): Promise<TResponse> {
  return requestJson<TResponse>(
    path,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
    "Cập nhật trạng thái thất bại. Vui lòng thử lại."
  );
}

export function deleteJson<TResponse>(path: string): Promise<TResponse> {
  return requestJson<TResponse>(
    path,
    { method: "DELETE" },
    "Yêu cầu xóa thất bại. Vui lòng thử lại."
  );
}

export async function deleteRequest(path: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const message =
      data?.message ||
      data?.detail ||
      `Xóa bài viết thất bại (mã ${res.status}). Vui lòng thử lại.`;
    throw new ApiError(message, res.status);
  }
}