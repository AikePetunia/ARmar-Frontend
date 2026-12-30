import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { readTags, toStoreRoles } from "@components/Filters/tags";
import { readProductTags } from "@components/Filters/productTags";
import type { SearchParams } from "@/types/facets";

export const SEARCH_LIMIT = 20;

export function useSearchQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const province = searchParams.get("province");
  const roles = toStoreRoles(readTags(searchParams)).join(",");
  const productTags = readProductTags(searchParams);

  // La pagina vive en la URL, no en estado: asi ?page=5 se respeta al entrar
  // directo, al recargar y al usar atras/adelante del navegador.
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  // se puede buscar sin texto, solo con etiquetas, orden o precio
  const hasFilters = Boolean(
    searchParams.get("tags") ||
      province ||
      productTags.length ||
      sort ||
      minPrice ||
      maxPrice,
  );
  const canSearch = Boolean(query || hasFilters);

  const params: SearchParams = {
    q: query,
    tags: productTags,
    roles,
    sort,
    minPrice,
    maxPrice,
    province,
    offset: (page - 1) * SEARCH_LIMIT,
  };

  // El panel se reinicia si cambia algo que edita como borrador. Los filtros de
  // producto y la pagina los lee directo de la URL.
  const draftParams = new URLSearchParams(searchParams);
  draftParams.delete("filtros");
  draftParams.delete("page");
  const filtersKey = draftParams.toString();

  const setPage = useCallback(
    (target: number, options?: { replace?: boolean; scroll?: boolean }) => {
      const next = new URLSearchParams(searchParams);
      if (target <= 1) {
        next.delete("page");
      } else {
        next.set("page", `${target}`);
      }
      setSearchParams(next, { replace: options?.replace });

      if (options?.scroll) {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
    },
    [searchParams, setSearchParams],
  );

  return { params, query, page, canSearch, filtersKey, setPage };
}
