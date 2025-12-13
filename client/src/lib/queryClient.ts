import { QueryClient, QueryFunction } from "@tanstack/react-query";

const apiBase =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    (import.meta.env as Record<string, string | undefined>).VITE_API_BASE?.replace(/\/$/, "")) ||
  "";

function normalizePath(queryKey: readonly unknown[]) {
  const parts = queryKey.filter(Boolean).map(String);
  const joined = parts.join("/").replace(/\/{2,}/g, "/");
  return joined.startsWith("/") ? joined : `/${joined}`;
}

function buildUrl(path: string) {
  if (path === "/undefined" || path === "/") {
    throw new Error("Invalid API path from queryKey");
  }

  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!apiBase) return normalized;
  if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
    return normalized;
  }

  // Avoid double /api when the base already ends with /api
  const trimmedPath =
    apiBase.endsWith("/api") && normalized.startsWith("/api")
      ? normalized.slice(4) || "/"
      : normalized;

  return `${apiBase}${trimmedPath.startsWith("/") ? "" : "/"}${trimmedPath}`;
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  if (typeof url === "string" && url.includes("undefined")) {
    throw new Error(`Attempted ${method} to an undefined resource: ${url}`);
  }

  const res = await fetch(buildUrl(url), {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    // Use credentials only when we are same-origin; cross-origin CORS backend typically blocks them.
    credentials: apiBase ? "omit" : "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const path = normalizePath(queryKey);
    const res = await fetch(buildUrl(path), {
      credentials: apiBase ? "omit" : "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
