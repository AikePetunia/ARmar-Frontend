import type { Products } from "./products";

// { tipo: { ram: 420, gpu: 130 }, gen: { ddr4: 230, ddr5: 180 } }
export type Facets = Record<string, Record<string, number>>;

export type SearchResponse = {
  hits: (Products & { product_tags: string[] })[];
  // null si la funcion product_facets todavia no existe en la DB
  facets: Facets | null;
  estimatedTotalHits: number;
};

export type SearchParams = {
  q?: string;
  tags?: string[]; // ["tipo:ram", "gen:ddr5"]
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  storeId?: string;
  offset?: number;
};
