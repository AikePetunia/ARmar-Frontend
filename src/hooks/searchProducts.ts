// Prototipo: GET /products con filtros por tags y facetas.
//
//   const { hits, facets } = await searchProducts({ q: "16gb", tags: selected });
//   facetGroups(facets, selected).map((group) => /* titulo + checkboxes */);
//   onClick={() => setSelected(toggleTag(selected, option.tag))}
//
// Guardar la seleccion en la URL como ?filtros=tipo:ram,gen:ddr5 (?tags= ya lo usan los roles).
import type { Facets, SearchParams, SearchResponse } from "../types/facets";

const API_LINK =
  import.meta.env.VITE_ENVIROMENT === "dev"
    ? "http://localhost:3000/"
    : import.meta.env.VITE_API_URL;

export async function searchProducts(
  { q = "", tags = [], sort, minPrice, maxPrice, storeId, offset }: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q });
  if (tags.length) params.set("tag", tags.join(","));
  if (sort) params.set("sort", sort);
  if (minPrice !== undefined) params.set("minPrice", `${minPrice}`);
  if (maxPrice !== undefined) params.set("maxPrice", `${maxPrice}`);
  if (storeId) params.set("store_id", storeId);
  if (offset) params.set("offset", `${offset}`);

  const response = await fetch(`${API_LINK}products?${params}`, { signal });
  if (!response.ok) throw new Error(`http error ${response.status}`);
  return response.json();
}

// Grupos que se muestran, en este orden. Un grupo nuevo del backend se agrega aca.
const GROUP_LABELS: Record<string, string> = {
  tipo: "Tipo",
  estado: "Estado",
  gen: "Generación",
  capacidad: "Capacidad",
  mhz: "Frecuencia (MHz)",
  formato: "Formato",
  clase: "Clase",
  interfaz: "Interfaz",
  pulgadas: "Pulgadas",
  hz: "Refresco (Hz)",
  panel: "Panel",
  chip: "Chip",
  vram: "VRAM",
  watts: "Potencia (W)",
  cert: "80 Plus",
  cpu: "Procesador",
  socket: "Socket",
  conexion: "Conexión",
  rasgo: "Características",
  para: "Para",
  incluye: "Incluye",
};

// sin elegir un tipo, solo se muestran los grupos que valen para cualquier producto
const ALWAYS_VISIBLE = ["tipo", "estado", "capacidad"];

// "16gb" -> 16, "1tb" -> 1024, para ordenar por tamaño y no por texto
const size = (value: string) =>
  parseFloat(value) * (value.endsWith("tb") ? 1024 : 1);

export function facetGroups(facets: Facets | null, selected: string[]) {
  if (!facets) return [];
  const hasType = selected.some((tag) => tag.startsWith("tipo:"));

  return Object.entries(GROUP_LABELS)
    .filter(([key]) => facets[key] && (hasType || ALWAYS_VISIBLE.includes(key)))
    .map(([key, label]) => ({
      key,
      label,
      options: Object.entries(facets[key])
        .sort(([a, totalA], [b, totalB]) =>
          Number.isNaN(size(a)) ? totalB - totalA : size(a) - size(b),
        )
        .map(([value, total]) => ({
          tag: `${key}:${value}`,
          value,
          total,
          checked: selected.includes(`${key}:${value}`),
        })),
    }));
}

export function toggleTag(selected: string[], tag: string) {
  if (selected.includes(tag)) return selected.filter((t) => t !== tag);
  // al cambiar de tipo, los filtros del tipo anterior dejan de tener sentido
  const kept = tag.startsWith("tipo:")
    ? selected.filter((t) => t.startsWith("estado:"))
    : selected;
  return [...kept, tag];
}
