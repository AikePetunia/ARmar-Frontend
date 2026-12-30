import { useSearchParams } from "react-router-dom";
import { SORT_OPTIONS } from "./filterOptions";
import {
  readProductTags,
  tagLabel,
  toggleProductTag,
  writeProductTags,
} from "./productTags";
import { readTags } from "./tags";

const money = (value: string) => `$${Number(value).toLocaleString("es-AR")}`;

function useFilterChips() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get("sort");
  const min = searchParams.get("minPrice");
  const max = searchParams.get("maxPrice");
  const province = searchParams.get("province");
  const productTags = readProductTags(searchParams);
  const storeTags = readTags(searchParams);

  const chips = [
    sort && {
      key: "sort",
      label: SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort,
    },
    min && { key: "minPrice", label: `Desde ${money(min)}` },
    max && { key: "maxPrice", label: `Hasta ${money(max)}` },
    province && { key: "province", label: province },
    ...storeTags.map((tag) => ({ key: tag, label: tag })),
    ...productTags.map((tag) => ({ key: tag, label: tagLabel(tag) })),
  ].filter((chip) => !!chip);

  const remove = (key: string) => {
    const next = new URLSearchParams(searchParams);
    if (productTags.includes(key)) {
      writeProductTags(next, toggleProductTag(productTags, key));
    } else if (storeTags.includes(key)) {
      const rest = storeTags.filter((tag) => tag !== key);
      if (rest.length) next.set("tags", rest.join(","));
      else next.delete("tags");
    } else {
      next.delete(key);
    }
    next.delete("page");
    setSearchParams(next);
  };

  const removeAll = () => {
    const q = searchParams.get("q");
    setSearchParams(q ? { q } : {});
  };

  return { chips, remove, removeAll };
}

export function ActiveFilters({ total }: { total: number }) {
  const { chips, remove } = useFilterChips();

  return (
    <div className="active-filters">
      <span>{total.toLocaleString("es-AR")} resultados</span>
      <FilterChips chips={chips} onRemove={remove} />
    </div>
  );
}

export function RemoveFilters() {
  const { chips, remove, removeAll } = useFilterChips();
  // el orden no cambia cuantos resultados hay
  const removable = chips.filter(({ key }) => key !== "sort");
  if (removable.length === 0) return null;

  return (
    <div className="remove-filters">
      <p>
        {removable.length > 1
          ? "Quizá aparezca algo con menos filtros. Probá quitar alguno:"
          : "Quizá aparezca algo sin este filtro:"}
      </p>
      <div className="active-filters">
        <FilterChips chips={removable} onRemove={remove} />
      </div>
      {removable.length > 1 && (
        <button type="button" className="facet-more" onClick={removeAll}>
          Quitar todos los filtros
        </button>
      )}
    </div>
  );
}

type FilterChipsProps = {
  chips: { key: string; label: string }[];
  onRemove: (key: string) => void;
};

function FilterChips({ chips, onRemove }: FilterChipsProps) {
  return (
    <>
      {chips.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className="active-filters__chip"
          onClick={() => onRemove(key)}
          aria-label={`Quitar filtro ${label}`}
        >
          {label} ×
        </button>
      ))}
    </>
  );
}
