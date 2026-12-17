const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "pkgpulse_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider puts here a function that logs out, used when the token expires
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      // the token goes with every request, the server knows who we are
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    // our API answers with { error: "..." }
    const body = await res.json().catch(() => ({}));
    // expired or invalid token on a protected route: log out
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Server error: ${res.status}`);
  }
  // 204 No Content has no body
  return res.status === 204 ? null : res.json();
}

export function fetchPackages() {
  return request("/packages");
}

export function fetchDistros() {
  return request("/distros");
}

export function fetchCategories() {
  return request("/categories");
}

export function createPackage(pkg) {
  return request("/packages", { method: "POST", body: JSON.stringify(pkg) });
}

export function updatePackage(id, changes) {
  return request(`/packages/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deletePackage(id) {
  return request(`/packages/${id}`, { method: "DELETE" });
}

export function fetchPackage(id) {
  return request(`/packages/${id}`);
}

export function fetchDistro(id) {
  return request(`/distros/${id}`);
}

// Accounts. The fields are called nume, email and parola, like in every project of the course.
export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola: password }),
  });
}

export function register(name, email, password) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume: name, email, parola: password }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// everything the server stores about the user (for the "Download my data" button)
export function exportMyData() {
  return request("/auth/me/export");
}

// the password is asked again, to be sure that it is the owner
export function deleteAccount(password) {
  return request("/auth/me", { method: "DELETE", body: JSON.stringify({ parola: password }) });
}
