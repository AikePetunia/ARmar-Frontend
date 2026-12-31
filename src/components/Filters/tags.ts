export const tagging1 = [
  {
    type: "Componentes",
    icon: "fa-solid fa-microchip fa-sm",
  },
  {
    type: "Periférico",
    icon: "fa-solid fa-keyboard fa-sm",
  },
  {
    type: "Setup",
    icon: "fa-solid fa-desktop fa-sm",
  },
  {
    type: "Geek",
    icon: "fa-solid fa-dice-d20 fa-sm",
  },
  {
    type: "Accesorios",
    icon: "fa-solid fa-headphones fa-sm",
  },
  {
    type: "Consolas",
    icon: "fa-solid fa-gamepad fa-sm",
  },
  {
    type: "Oficina",
    icon: "fa-solid fa-briefcase fa-sm",
  },
  {
    type: "Hogar",
    icon: "fa-solid fa-house fa-sm",
  },
];

export const tagging2 = [
  {
    type: "Usados",
    icon: "fa-solid fa-clock-rotate-left fa-sm",
    tooltip: "Productos usados o seminuevos que ya tuvieron uso previo.",
  },
  {
    type: "Outlet",
    icon: "fa-solid fa-box-open fa-sm",
    tooltip:
      "Productos de outlet, open box, exhibición o reacondicionados (refurbished).",
  },
  {
    type: "Combos",
    icon: "fa-solid fa-boxes-stacked fa-sm",
  },
  {
    type: "Simuladores",
    icon: "fa-solid fa-vr-cardboard fa-sm",
  },
];

// Las etiquetas viajan en la URL como ?tags=Hardware,Hogar
export const readTags = (params: URLSearchParams) =>
  params.get("tags")?.split(",").filter((tag) => tag in STORE_ROLE_BY_TAG) ?? [];

// valores de role que acepta el backend (STORE_ROLES en safeQuery.ts)
type StoreRole =
  | "componentes"
  | "perifericos"
  | "setup"
  | "geek"
  | "accesorios"
  | "consolas"
  | "oficina"
  | "hogar";

// Las etiquetas de "Busco tiendas que vendan" equivalen a un store_role del backend
const STORE_ROLE_BY_TAG: Record<string, StoreRole> = {
  Componentes: "componentes",
  Periférico: "perifericos",
  Setup: "setup",
  Geek: "geek",
  Accesorios: "accesorios",
  Consolas: "consolas",
  Oficina: "oficina",
  Hogar: "hogar",
};

export const toStoreRoles = (tags: string[]) =>
  tags.map((tag) => STORE_ROLE_BY_TAG[tag]).filter(Boolean);

// Estas etiquetas hablan del producto y no de la tienda: al buscar se convierten
// en tags de producto (ver productTags.ts)
const PRODUCT_TAGS_BY_TAG: Record<string, string[]> = {
  Usados: ["estado:usado"],
  Outlet: ["estado:outlet"],
  Combos: ["tipo:combo"],
  Simuladores: ["tipo:simulador"],
};

export const isProductTag = (tag: string) => tag in PRODUCT_TAGS_BY_TAG;

export const toProductTags = (tags: string[]) =>
  tags.flatMap((tag) => PRODUCT_TAGS_BY_TAG[tag] ?? []);
