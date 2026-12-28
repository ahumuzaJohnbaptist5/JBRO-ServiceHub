const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/repairs";

export async function requestRepairs(path = "", options = {}) {
  let response;
  try {
    response = await fetch(API_BASE + path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
  } catch {
    throw new Error("Cannot reach the API. Start the Express backend on port 5000.");
  }
  const result = await response.json().catch(() => {
    throw new Error("The API returned an invalid response.");
  });
  if (!response.ok) throw new Error(result.message || "Request failed.");
  return result;
}
