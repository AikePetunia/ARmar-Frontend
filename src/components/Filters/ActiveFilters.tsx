import { useSearchParams } from "react-router-dom";
import { SORT_OPTIONS } from "./filterOptions";

const money = (value: string) => `$${Number(value).toLocaleString("es-AR")}`;

// Cantidad de resultados y un chip por cada filtro de orden/precio/provincia aplicado.
export function ActiveFilters({ total }: { total: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get("sort");
  const min = searchParams.get("minPrice");
  const max = searchParams.get("maxPrice");
  const province = searchParams.get("province");

  const chips = [
    sort && {
      key: "sort",
      label: SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort,
    },
    min && { key: "minPrice", label: `Desde ${money(min)}` },
    max && { key: "maxPrice", label: `Hasta ${money(max)}` },
    province && { key: "province", label: province },
  ].filter((chip) => !!chip);

  const remove = (key: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  return (
    <div className="active-filters">
      <span>{total.toLocaleString("es-AR")} resultados</span>
      {chips.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className="active-filters__chip"
          onClick={() => remove(key)}
          aria-label={`Quitar filtro ${label}`}
        >
          {label} ×
        </button>
      ))}
    </div>
  );
}
