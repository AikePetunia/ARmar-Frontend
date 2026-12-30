export type Store = {
  store_id: string;
  store_name: string;
  store_url: string;
  store_image_url: string;
  trust_factor: number;
  seller_type: string[];
  tags: string[];
};

/*
type Store = {
  store_id: string;
  store_name: string;
  store_url: string;
  store_image_url: string;
  trust_factor: number;
  store_role: string[];
  tags: string[];
  products: Products[];
};
*/