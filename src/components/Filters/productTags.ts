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

// grupos de atributos que corresponden a cada tipo (espeja ATRIBUTOS del backend)
const GROUPS_BY_TYPE: Record<string, string[]> = {
  ram: ["gen", "capacidad", "mhz", "formato", "rasgo"],
  almacenamiento: ["clase", "interfaz", "capacidad", "para", "rasgo"],
  monitor: ["pulgadas", "hz", "panel", "rasgo"],
  tv: ["pulgadas", "panel", "rasgo"],
  notebook: ["pulgadas", "hz", "gen", "cpu", "rasgo"],
  tablet: ["pulgadas", "rasgo"],
  gpu: ["chip", "vram", "rasgo"],
  fuente: ["watts", "cert", "rasgo"],
  procesador: ["cpu", "socket", "rasgo"],
  mother: ["cpu", "socket", "gen", "rasgo"],
  refrigeracion: ["socket", "para", "rasgo"],
  combo: ["cpu", "socket", "gen", "incluye", "rasgo"],
  pc_armada: ["cpu", "gen", "incluye", "rasgo"],
  teclado: ["conexion", "rasgo"],
  mouse: ["conexion", "rasgo"],
  auricular: ["conexion", "rasgo"],
  parlante: ["conexion", "rasgo"],
  joystick: ["conexion", "rasgo"],
  microfono: ["conexion", "rasgo"],
  simulador: ["conexion", "rasgo"],
  soporte: ["para", "rasgo"],
  funda: ["para", "rasgo"],
  almohadilla: ["para", "rasgo"],
  cable: ["para", "rasgo"],
  energia: ["para", "rasgo"],
};

function allowedGroups(selectedType?: string): Set<string> {
  if (!selectedType) return new Set(ALWAYS_VISIBLE);
  return new Set([
    "tipo",
    "estado",
    ...(GROUPS_BY_TYPE[selectedType] ?? ["rasgo"]),
  ]);
}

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

export const TAG_TOOLTIPS: Record<string, string> = {
  "estado:usado": "Productos usados o seminuevos que ya tuvieron uso previo.",
  "estado:outlet":
    "Productos de outlet, open box, exhibición o reacondicionados (refurbished).",
};

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9"]+/g, " ")
    .trim();

const containsPhrase = (haystack: string, needle: string) =>
  needle.length > 0 && ` ${haystack} `.includes(` ${needle} `);

function isCoveredByQuery(query: string, key: string, value: string, label: string) {
  const normQuery = normalizeText(query);
  if (!normQuery) return false;

  const normLabel = normalizeText(label);
  if (containsPhrase(normQuery, normLabel)) return true;

  // Para unidades ("32 GB" -> "32gb", "144 Hz" -> "144hz")
  const compactLabel = normLabel.replace(/\s+/g, "");
  if (compactLabel !== normLabel && containsPhrase(normQuery, compactLabel)) {
    return true;
  }

  // Para valores no numericos ("tipo:ram" -> "ram", "tipo:gpu" -> "gpu")
  if (!UNITS[key]) {
    const normValue = normalizeText(value.replaceAll("_", " "));
    if (normValue.length >= 2 && containsPhrase(normQuery, normValue)) {
      return true;
    }
  }

  return false;
}

// Devuelve los tags que ya coinciden con el texto buscado (para autoseleccionarlos).
export function matchingQueryTags(facets: Facets | null, query: string): string[] {
  if (!facets || !query.trim()) return [];

  const matched: string[] = [];
  let matchedType: string | undefined;

  // Como solo se elige un tipo por vez, si varios coinciden gana el de mas resultados.
  if (facets.tipo) {
    const bestType = Object.entries(facets.tipo)
      .filter(([value]) =>
        isCoveredByQuery(query, "tipo", value, valueLabel("tipo", value)),
      )
      .sort(([, totalA], [, totalB]) => totalB - totalA)[0];
    if (bestType) {
      matchedType = bestType[0];
      matched.push(`tipo:${matchedType}`);
    }
  }

  const allowed = allowedGroups(matchedType);
  for (const key of Object.keys(GROUP_LABELS)) {
    if (key === "tipo" || !facets[key] || !allowed.has(key)) continue;

    for (const value of Object.keys(facets[key])) {
      if (isCoveredByQuery(query, key, value, valueLabel(key, value))) {
        matched.push(`${key}:${value}`);
      }
    }
  }

  return matched;
}

export function facetGroups(facets: Facets | null, selected: string[]) {
  if (!facets) return [];
  const selectedTypeTag = selected.find((tag) => tag.startsWith("tipo:"));
  const selectedType = selectedTypeTag?.slice("tipo:".length);
  const allowed = allowedGroups(selectedType);

  return Object.entries(GROUP_LABELS)
    .filter(([key]) => facets[key] && allowed.has(key))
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
