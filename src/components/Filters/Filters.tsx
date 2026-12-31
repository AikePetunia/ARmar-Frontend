import "./Filters.css";
import type { Facets } from "@/types/facets";
import { FacetFilters } from "./FacetFilters";
import { TagFilters } from "./TagFilters";
import {
  matchingQueryTags,
  readProductTags,
  toggleProductTag,
  writeProductTags,
} from "./productTags";
import { readTags } from "./tags";
import { useSearchParams } from "react-router-dom";
import { useEffect, useId, useRef, useState } from "react";
import { PROVINCES, SORT_OPTIONS, normalizeFilters, onlyDigits } from "./filterOptions";

type FiltersProps = {
  facets: Facets | null;
  onApply?: () => void;
};

export function Filters({ facets, onApply }: FiltersProps) {
  const id = useId();
  const [searchParams, setSearchParams] = useSearchParams();
  // const [isOpen, setIsOpen] = useState(false);

  const [draftFilters, setDraftFilters] = useState({
    sort: searchParams.get("sort") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    province: searchParams.get("province") ?? "",
  });

  const query = searchParams.get("q") ?? "";
  const urlProductTags = readProductTags(searchParams);
  const userTouchedFacets = useRef(false);

  const [draftTags, setDraftTags] = useState(() => readTags(searchParams));
  const [draftProductTags, setDraftProductTags] = useState(() =>
    urlProductTags.length > 0
      ? urlProductTags
      : matchingQueryTags(facets, query),
  );

  // Si las facetas llegan despues del mount y no hay filtros aplicados en la URL,
  // autoselecciona los tags que coinciden con la busqueda (ej. "ram" -> Memoria RAM).
  useEffect(() => {
    if (userTouchedFacets.current || urlProductTags.length > 0 || !facets) {
      return;
    }
    const matched = matchingQueryTags(facets, query);
    if (matched.length > 0) {
      setDraftProductTags(matched);
    }
  }, [facets, query, urlProductTags.length]);

  const hasFilters =
    !!searchParams.get("sort") ||
    !!searchParams.get("minPrice") ||
    !!searchParams.get("maxPrice") ||
    !!searchParams.get("province") ||
    !!searchParams.get("tags") ||
    urlProductTags.length > 0 ||
    draftProductTags.length > 0 ||
    draftTags.length > 0;

  const toggleTag = (tag: string) => {
    setDraftTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const toggleFacet = (tag: string) => {
    userTouchedFacets.current = true;
    setDraftProductTags((prev) => toggleProductTag(prev, tag));
  };

  const tagsChanged =
    [...draftTags].sort().join() !== readTags(searchParams).sort().join();

  const productTagsChanged =
    [...draftProductTags].sort().join() !== [...urlProductTags].sort().join();

  // hay algo que aplicar solo si lo que esta en los campos difiere de la URL
  const hasChanges =
    tagsChanged ||
    productTagsChanged ||
    Object.entries(draftFilters).some(
      ([key, value]) => value !== (searchParams.get(key) ?? ""),
    );

  const handleChange = (key: string, value: string) => {
    setDraftFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyFilters = () => {
    const normalized = normalizeFilters(draftFilters);
    setDraftFilters(normalized);

    const next = new URLSearchParams(searchParams);
    Object.entries(normalized).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    if (draftTags.length) next.set("tags", draftTags.join(","));
    else next.delete("tags");
    writeProductTags(next, draftProductTags);

    // Otros filtros = otro set de resultados, se vuelve a la primera pagina.
    next.delete("page");
    setSearchParams(next);
    onApply?.();
    // setIsOpen(false);
  };

  const applyOnEnter = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") applyFilters();
  };

  const cleanFilters = () => {
    userTouchedFacets.current = true;
    const next = new URLSearchParams(searchParams);
    Object.keys(draftFilters).forEach((key) => {
      next.delete(key);
    });
    next.delete("tags");
    next.delete("filtros");
    next.delete("page");
    setSearchParams(next);
    setDraftFilters({ sort: "", minPrice: "", maxPrice: "", province: "" });
    setDraftTags([]);
    setDraftProductTags([]);
  };

  return (
    <>
      <aside className="filters-container">
        <div className="filter-header">
          <h3>
            <i className="fa-solid fa-sliders"></i> Filtros
          </h3>
        </div>
        {/*
        ordenar por:
        relevancia (Normal)
        precio bajo
        preico alto
        */}
        <div className="filter-group">
          <label htmlFor={`${id}-sort`} className="filter-title">
            Ordenar por
          </label>
          <select
            id={`${id}-sort`}
            value={draftFilters.sort}
            onChange={(e) => handleChange("sort", e.target.value)}
            className="generic-select"
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor={`${id}-min`} className="filter-title">
            Precio
          </label>
          <div className="price-inputs">
            <input
              id={`${id}-min`}
              type="text"
              inputMode="numeric"
              placeholder="Mínimo"
              aria-label="Precio mínimo"
              value={draftFilters.minPrice}
              onChange={(e) =>
                handleChange("minPrice", onlyDigits(e.target.value))
              }
              onKeyDown={applyOnEnter}
              className="generic-input"
            />
            <span className="price-separator">-</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Máximo"
              aria-label="Precio máximo"
              value={draftFilters.maxPrice}
              onChange={(e) =>
                handleChange("maxPrice", onlyDigits(e.target.value))
              }
              onKeyDown={applyOnEnter}
              className="generic-input"
            />
          </div>
        </div>
        <div className="filter-group">
          <label htmlFor={`${id}-province`} className="filter-title">
            Provincia
          </label>
          <select
            id={`${id}-province`}
            value={draftFilters.province}
            onChange={(e) => handleChange("province", e.target.value)}
            className="generic-select"
          >
            <option value="">Todas</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>
        <FacetFilters
          facets={facets}
          selected={draftProductTags}
          onToggle={toggleFacet}
        />
        <TagFilters selected={draftTags} onToggle={toggleTag} />
        <button
          className="filter_apply-btn"
          onClick={() => applyFilters()}
          disabled={!hasChanges}
        >
          Aplicar
        </button>
        <button
          onClick={cleanFilters}
          disabled={!hasFilters}
          className={`filter_clean-btn  ${hasFilters ? "active" : "inactive"}`}
        >
          <i className="fa-solid fa-trash"></i>
          Limpiar Filtros
        </button>
        {/* 
        <div className="filter-group">
          <label className="filter-title">Tiendas</label>
          <div className="checkbox-list">
            {stores.map((store) => (
              <label key={store} className="checkbox-item">
                <input type="checkbox" className="custom-checkbox" />
                <span className="checkbox-label">{store}</span>
              </label>
            ))}
          </div>
        </div>
      */}
      </aside>
    </>
  );
}
