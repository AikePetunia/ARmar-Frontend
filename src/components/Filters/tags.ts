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
    type: "Friki",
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
];

export const tagging2 = [
  {
    type: "Usados/outlet",
    icon: "fa-solid fa-box-open fa-sm",
  },
  {
    type: "Hogar",
    icon: "fa-solid fa-house fa-sm",
  },
  {
    type: "Combos",
    icon: "fa-solid fa-boxes-stacked fa-sm",
  },
  {
    type: "Simuladores",
    icon: "fa-solid fa-vr-cardboard fa-sm",
  },
  {
    type: "Gameroom",
    icon: "fa-solid fa-couch fa-sm",
  },
];

export const EXTRA_TAGS = ["Apple", "Compran usados", "Mayorista", "Simuladores"]; // this is temp

// Las etiquetas viajan en la URL como ?tags=Hardware,Hogar
export const readTags = (params: URLSearchParams) =>
  params.get("tags")?.split(",").filter(Boolean) ?? [];

// Las etiquetas de "Busco" equivalen a un store_role del backend
const STORE_ROLE_BY_TAG: Record<string, string> = {
  Componentes: "componentes",
  Periférico: "perifericos",
  Setup: "setup",
  Friki: "friki",
  Accesorios: "accesorios",
  Consolas: "consolas",
  Oficina: "oficina",
};

export const toStoreRoles = (tags: string[]) =>
  tags.map((tag) => STORE_ROLE_BY_TAG[tag]).filter(Boolean);
