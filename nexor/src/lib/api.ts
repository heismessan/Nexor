const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Erreur inconnue" }));
    throw new Error(err.detail ?? "Erreur inconnue");
  }

  return res.json();
}

export const authApi = {
  signup: (name: string, email: string, password: string) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email: string, password: string) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  googleCallback: (code: string) =>
    request("/auth/google/callback", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),
  updateProfile: (name: string, email: string) =>
  request("/auth/me", {
    method: "PUT",
    body: JSON.stringify({ name, email }),
  }),
  updatePassword: (current_password: string, new_password: string) =>
  request("/auth/password", {
    method: "PUT",
    body: JSON.stringify({ current_password, new_password }),
  }),
};

export const productsApi = {
  getKpis: () => request("/products/kpis"),

  getProducts: (params?: {
    platform?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
    page?: number;
    per_page?: number;
    min_score?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.platform)   query.set("platform",    params.platform);
    if (params?.search)     query.set("search",      params.search);
    if (params?.sort_by)    query.set("sort_by",     params.sort_by);
    if (params?.sort_order) query.set("sort_order",  params.sort_order);
    if (params?.page)       query.set("page",        String(params.page));
    if (params?.per_page)   query.set("per_page",    String(params.per_page));
    if (params?.min_score)  query.set("min_score",   String(params.min_score));
    const qs = query.toString();
    return request(`/products/${qs ? `?${qs}` : ""}`);
  },

  getOpportunities: () => request("/products/opportunities"),
};

export const paymentsApi = {
  getVariants: () => request("/payments/variants"),

  createCheckout: (variant_id: string, redirect_url: string) =>
    request("/payments/checkout", {
      method: "POST",
      body: JSON.stringify({ variant_id, redirect_url }),
    }),

  checkRefund: () => request("/payments/refund/check"),
};