import { TagItem } from "@components/common/SearchBar/TagItem/TagItem";
import { tagging1 } from "./tags";

type TagFiltersProps = {
  selected: string[];
  onToggle: (tag: string) => void;
};

export function TagFilters({ selected, onToggle }: TagFiltersProps) {
  return (
    <div className="filter-group">
      <span className="filter-title">Busco tiendas que vendan</span>
      <div className="filter-tags">
        {tagging1.map(({ type, icon }) => (
          <TagItem
            key={type}
            type={type}
            icon={icon}
            tagging={1}
            selected={selected.includes(type)}
            onToggle={() => onToggle(type)}
          />
        ))}
      </div>
    </div>
  );
}
