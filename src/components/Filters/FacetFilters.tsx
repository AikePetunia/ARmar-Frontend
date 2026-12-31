import { useState } from "react";
import type { Facets } from "@/types/facets";
import { facetGroups, TAG_TOOLTIPS, type FacetOption } from "./productTags";

const MAX_VISIBLE = 4;

type FacetFiltersProps = {
  facets: Facets | null;
  selected: string[];
  onToggle: (tag: string) => void;
};

// Un bloque de checkboxes por cada grupo de tags que trajo la busqueda.
export function FacetFilters({ facets, selected, onToggle }: FacetFiltersProps) {
  return (
    <>
      {facetGroups(facets, selected).map(({ key, label, options }) => (
        <FacetGroup
          key={key}
          title={label}
          options={options}
          onToggle={onToggle}
        />
      ))}
    </>
  );
}

type FacetGroupProps = {
  title: string;
  options: FacetOption[];
  onToggle: (tag: string) => void;
};

function FacetGroup({ title, options, onToggle }: FacetGroupProps) {
  const [expanded, setExpanded] = useState(false);

  // cerrado se ven las opciones con mas productos y las que ya estan marcadas
  const top = [...options]
    .sort((a, b) => b.total - a.total)
    .slice(0, MAX_VISIBLE);
  const visible = expanded
    ? options
    : options.filter((option) => option.checked || top.includes(option));

  return (
    <div className="filter-group" role="group" aria-label={title}>
      <span className="filter-title">{title}</span>
      <div className="checkbox-list">
        {visible.map(({ tag, label, total, checked }) => (
          <label key={tag} className="checkbox-item" title={TAG_TOOLTIPS[tag]}>
            <input
              type="checkbox"
              className="custom-checkbox"
              checked={checked}
              onChange={() => onToggle(tag)}
            />
            <span className="checkbox-label">{label}</span>
            <span className="checkbox-total">
              {total.toLocaleString("es-AR")}
            </span>
          </label>
        ))}
      </div>
      {options.length > MAX_VISIBLE && (
        <button
          type="button"
          className="facet-more"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Ver menos" : `Ver todos (${options.length})`}
        </button>
      )}
    </div>
  );
}
