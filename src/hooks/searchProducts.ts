// GET /products con filtros por tags y facetas.
import type { SearchParams, SearchResponse } from "../types/facets";

const API_LINK =
  import.meta.env.VITE_ENVIROMENT === "dev"
    ? "http://localhost:3000/"
    : import.meta.env.VITE_API_URL;

export async function searchProducts(
  { q = "", tags = [], roles, sort, minPrice, maxPrice, province, offset }: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q });
  if (tags.length) params.set("tag", tags.join(","));
  if (roles) params.set("role", roles);
  if (sort) params.set("sort", sort);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (province) params.set("province", province);
  if (offset) params.set("offset", `${offset}`);

  const response = await fetch(`${API_LINK}products?${params}`, { signal });
  if (!response.ok) throw new Error(`http error ${response.status}`);
  return response.json();
}
