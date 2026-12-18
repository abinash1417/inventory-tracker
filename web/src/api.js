// Base URL of the Spring Boot API
export const API = "http://localhost:8080";

// Calls the API and returns the JSON body (or null for 204 No Content).
// fetch does not throw on 4xx/5xx, so this does: the Error carries the API's own message
// (e.g. "SKU already exists"), which the forms show to the user.
export async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    console.error(method, path, "network error:", err);
    // The browser reports a blocked request (e.g. CORS on an outdated API build) the same way as a dead server
    throw new Error("Cannot reach the API. Check that it is running and restarted after code changes.", { cause: err });
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null); // an error page may not be JSON

  if (!response.ok) {
    console.warn(method, path, "rejected:", response.status, data?.message);
    throw new Error(data?.message || "Request failed (" + response.status + ")");
  }
  return data;
}
