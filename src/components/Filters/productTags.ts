import type { Facets } from "@/types/facets";

export const readProductTags = (params: URLSearchParams) =>
  params.get("filtros")?.split(",").filter(Boolean) ?? [];

export function writeProductTags(params: URLSearchParams, tags: string[]) {
  if (tags.length) params.set("filtros", tags.join(","));
  else params.delete("filtros");
}

// Grupos que se muestran, en este orden. Un grupo nuevo del backend se agrega aca.
const GROUP_LABELS: Record<string, string> = {
  tipo: "Tipo",
  estado: "Estado",
  gen: "Generación",
  capacidad: "Capacidad",
  mhz: "Frecuencia",
  formato: "Formato",
  clase: "Clase",
  interfaz: "Interfaz",
  pulgadas: "Pulgadas",
  hz: "Refresco",
  panel: "Panel",
  chip: "Chip",
  vram: "VRAM",
  watts: "Potencia",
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

// valores que no alcanza con poner en mayuscula
const VALUE_LABELS: Record<string, string> = {
  camara: "Cámara",
  electrodomestico: "Electrodoméstico",
  energia: "Energía",
  gpu: "Placa de video",
  iluminacion: "Iluminación",
  inalambrico: "Inalámbrico",
  mecanico: "Mecánico",
  microfono: "Micrófono",
  microsd: "microSD",
  mother: "Motherboard",
  nvme: "NVMe",
  pasta_termica: "Pasta térmica",
  pc_armada: "PC armada",
  ram: "Memoria RAM",
  red: "Redes",
  refrigeracion: "Refrigeración",
  streaming_equipo: "Equipo de streaming",
  tableta_grafica: "Tableta gráfica",
};

const UPPERCASE =
  /^(ddr\d|am\d|lga\d+|ssd|hdd|sata|ips|va|tn|oled|qled|dimm|sodimm|amd|nvidia|rgb|tv)$/;

const UNITS: Record<string, string> = {
  hz: " Hz",
  mhz: " MHz",
  watts: " W",
  pulgadas: '"',
};

function valueLabel(key: string, value: string) {
  if (UNITS[key]) return value + UNITS[key];
  if (VALUE_LABELS[value]) return VALUE_LABELS[value];
  if (UPPERCASE.test(value)) return value.toUpperCase();
  if (/^[\d.]+(gb|tb)$/.test(value)) {
    return value.replace(/(gb|tb)$/, (unit) => ` ${unit.toUpperCase()}`);
  }
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "gen:ddr5" -> "Generacion: DDR5"
export function tagLabel(tag: string) {
  const [key, value = ""] = tag.split(":");
  return `${GROUP_LABELS[key] ?? key}: ${valueLabel(key, value)}`;
}

// "16gb" -> 16, "1tb" -> 1024, para ordenar por tamaño y no por texto
const size = (value: string) =>
  parseFloat(value) * (value.endsWith("tb") ? 1024 : 1);

export type FacetOption = {
  tag: string;
  label: string;
  total: number;
  checked: boolean;
};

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
        .map(
          ([value, total]): FacetOption => ({
            tag: `${key}:${value}`,
            label: valueLabel(key, value),
            total,
            checked: selected.includes(`${key}:${value}`),
          }),
        ),
    }));
}

const isType = (tag: string) => tag.startsWith("tipo:");
const isCondition = (tag: string) => tag.startsWith("estado:");

// Se elige un tipo por vez: al cambiarlo o quitarlo, los filtros de ese tipo
// (DDR5, 144 Hz...) dejan de tener sentido y solo queda el estado.
export function toggleProductTag(selected: string[], tag: string) {
  if (selected.includes(tag)) {
    const rest = selected.filter((t) => t !== tag);
    return isType(tag) ? rest.filter((t) => isCondition(t) || isType(t)) : rest;
  }
  return [...(isType(tag) ? selected.filter(isCondition) : selected), tag];
}
