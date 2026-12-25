export const SESSION_EXPIRED = "sf:session-expired";

async function request(method, path, body, signal) {
  const timeout = AbortSignal.timeout(12000);
  const options = { method, signal: signal ? AbortSignal.any([signal, timeout]) : timeout };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  const res = await fetch(path, options);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    // Auth endpoints use 401 for bad credentials and signed-out visitors.
    if (res.status === 401 && !path.startsWith("/api/auth/")) window.dispatchEvent(new Event(SESSION_EXPIRED));
    const error = new Error(data?.message || "The service is unavailable. Please try again.");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (path, signal) => request("GET", path, undefined, signal),
  post: (path, body) => request("POST", path, body),
  patch: (path, body) => request("PATCH", path, body),
};
