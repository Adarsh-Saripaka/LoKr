export async function apiRequest(endpoint, options = {}) {
  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include", // Preserves the session cookie
  };

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  let res;
  try {
    res = await fetch(endpoint, config);
  } catch (error) {
    throw new Error(
      "Unable to reach the LoKr backend. Make sure it is running on port 5000 and PostgreSQL is configured.",
      { cause: error }
    );
  }
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Network response failed");
  }

  return data;
}