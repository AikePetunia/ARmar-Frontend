import { useId } from "react";
import {
  PROVINCES,
  SORT_OPTIONS,
  onlyDigits,
  type PriceFilters,
} from "@components/Filters/filterOptions";
import "./TagInputs.css";

type TagInputsProps = {
  filters: PriceFilters;
  onFiltersChange: (filters: PriceFilters) => void;
  onSubmit: () => void;
};

export function TagInputs({
  filters,
  onFiltersChange,
  onSubmit,
}: TagInputsProps) {
  const id = useId();

  const handleFilter = (key: keyof PriceFilters, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const submitOnEnter = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") onSubmit();
  };

  return (
    <>
      <hr
        style={{
          border: "none",
          borderTop: "1px solid gray",
          margin: "16px 0 0 0",
        }}
      />
      <div className="ti__container">
        <div className="ti__price-options">
          <div className="ti__price-sort">
            <label htmlFor={`${id}-sort`} className="ti__filter-title">
              Ordenar por
            </label>
            <select
              id={`${id}-sort`}
              value={filters.sort}
              onChange={(e) => handleFilter("sort", e.target.value)}
              className="generic-select"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="ti__price-sort">
            <label htmlFor={`${id}-province`} className="ti__filter-title">
              Provincia
            </label>
            <select
              id={`${id}-province`}
              value={filters.province}
              onChange={(e) => handleFilter("province", e.target.value)}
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
          <div className="ti__price-range">
            <label htmlFor={`${id}-min`} className="ti__filter-title">
              Precio
            </label>
            <div className="price-inputs">
              <input
                id={`${id}-min`}
                type="text"
                inputMode="numeric"
                placeholder="Mínimo"
                aria-label="Precio mínimo"
                value={filters.minPrice}
                onChange={(e) =>
                  handleFilter("minPrice", onlyDigits(e.target.value))
                }
                onKeyDown={submitOnEnter}
                className="generic-input"
              />
              <span className="price-separator">-</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Máximo"
                aria-label="Precio máximo"
                value={filters.maxPrice}
                onChange={(e) =>
                  handleFilter("maxPrice", onlyDigits(e.target.value))
                }
                onKeyDown={submitOnEnter}
                className="generic-input"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default TagInputs;
