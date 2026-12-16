import { apiDownload, apiFetch } from "./client";
import type {
  ApiClientRequest,
  ApiClientResponse,
  ApiDashboardSummary,
  ApiPageProduct,
  ApiProduct,
  ApiProductRequest,
  ApiReport,
  ApiStatusUpdate,
} from "./types";

export const productsApi = {
  async listAll(): Promise<ApiProduct[]> {
    const all: ApiProduct[] = [];
    let page = 0;

    while (true) {
      const res = await apiFetch<ApiPageProduct>(
        `/products?page=${page}&size=100&sort=name`
      );
      all.push(...(res.content ?? []));
      const totalPages = res.totalPages ?? 1;
      if (res.last || page + 1 >= totalPages) break;
      page += 1;
    }

    return all;
  },

  create: (payload: ApiProductRequest) =>
    apiFetch<ApiProduct>("/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: ApiProductRequest) =>
    apiFetch<ApiProduct>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiFetch<void>(`/products/${id}`, { method: "DELETE" }),
};

export const clientsApi = {
  list: () => apiFetch<ApiClientResponse[]>("/clients"),

  get: (id: string) => apiFetch<ApiClientResponse>(`/clients/${id}`),

  create: (payload: ApiClientRequest) =>
    apiFetch<ApiClientResponse>("/clients", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: ApiClientRequest) =>
    apiFetch<ApiClientResponse>(`/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiFetch<void>(`/clients/${id}`, { method: "DELETE" }),

  updateStatus: (id: string, payload: ApiStatusUpdate) =>
    apiFetch<ApiClientResponse>(`/clients/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

export const dashboardApi = {
  summary: () => apiFetch<ApiDashboardSummary>("/dashboard/summary"),
};

export const reportsApi = {
  get: (from: string, to: string) =>
    apiFetch<ApiReport>(
      `/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    ),

  async downloadCsv(from: string, to: string): Promise<{ blob: Blob; filename: string }> {
    const { blob, filename } = await apiDownload(
      `/reports/csv?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    );
    return {
      blob,
      filename: filename ?? `relatorio_vendas_${from}_a_${to}.csv`,
    };
  },
};
