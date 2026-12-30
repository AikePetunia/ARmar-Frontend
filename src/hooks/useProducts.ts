import { useQuery } from "@tanstack/react-query";
import { searchProducts } from "./searchProducts";
import type { SearchParams } from "@/types/facets";

export const useSearchProducts = (params: SearchParams, enabled: boolean) => {
  return useQuery({
    queryKey: ["products", params],
    queryFn: ({ signal }) => searchProducts(params, signal),
    enabled,
    placeholderData: (previousData, previousQuery) => {
      const prevParams = previousQuery?.queryKey[1] as SearchParams | undefined;
      return prevParams?.q === params.q ? previousData : undefined;
    },
  });
};
