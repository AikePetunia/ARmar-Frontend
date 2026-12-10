export type PriceFilters = {
  sort: string;
  minPrice: string;
  maxPrice: string;
  province: string;
};

export const PROVINCES = [
  "Buenos Aires",
  "CABA",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

export const SORT_OPTIONS = [
  { value: "", label: "Relevancia" },
  { value: "last_price:asc", label: "Menor precio" },
  { value: "last_price:desc", label: "Mayor precio" },
  { value: "trust_factor:desc", label: "Confianza de página" },
];

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

// Si el minimo es mayor que el maximo se dan vuelta, asi no devuelve vacio.
export function normalizeFilters(filters: PriceFilters): PriceFilters {
  const { minPrice, maxPrice } = filters;
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return { ...filters, minPrice: maxPrice, maxPrice: minPrice };
  }
  return filters;
}
