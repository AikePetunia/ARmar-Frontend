import { TagItem } from "@components/common/SearchBar/TagItem/TagItem";
import { EXTRA_TAGS, tagging1, tagging2 } from "./tags";

const groups = [
  { title: "Busco", tags: tagging1 },
  { title: "En", tags: tagging2 },
  {
    title: "Más etiquetas",
    // "Simuladores" ya esta en el grupo "En"
    tags: EXTRA_TAGS.filter((t) => !tagging2.some((x) => x.type === t)).map(
      (type) => ({ type, icon: "fa-solid fa-tag fa-sm" }),
    ),
  },
];

type TagFiltersProps = {
  selected: string[];
  onToggle: (tag: string) => void;
};

export function TagFilters({ selected, onToggle }: TagFiltersProps) {
  return (
    <>
      {groups.map((group) => (
        <div className="filter-group" key={group.title}>
          <span className="filter-title">{group.title}</span>
          <div className="filter-tags">
            {group.tags.map(({ type, icon }) => (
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
      ))}
    </>
  );
}
