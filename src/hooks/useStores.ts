import { useQuery } from "@tanstack/react-query";
import { getStores, getStoresDetail } from "./getStores";

export const useStores = () => {
  return useQuery({
    queryKey: ["stores"],
    queryFn: getStores,
  });
};

export const useStoreDetail = (store_id: string) => {
  return useQuery({
    queryKey: ["store", store_id],
    queryFn: () => getStoresDetail(store_id),
    enabled: Boolean(store_id),
  });
};