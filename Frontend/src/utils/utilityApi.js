const API_ROOT = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export async function utilityApi(path, options = {}) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Session expired. Please log in again.");

  const { body, headers, ...rest } = options;
  const response = await fetch(`${API_ROOT}/api${path}`, {
    ...rest,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}
