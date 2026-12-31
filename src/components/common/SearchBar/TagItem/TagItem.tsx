import "./TagItem.css";

type TagItemProps = {
  type: string;
  icon: string;
  tagging: 1 | 2;
  selected: boolean;
  tooltip?: string;
  onToggle: () => void;
};

export function TagItem({
  type,
  icon,
  tagging,
  selected,
  tooltip,
  onToggle,
}: TagItemProps) {
  return (
    <div
      className={`sb__tag${tagging}-container${selected ? " added" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      title={tooltip}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
    >
      <i className={icon} style={{ color: "white" }}></i>
      <span>{type}</span>
      {/* addedTag && <i className="fa-solid fa-x" style={{ color: "white" }}></i> */}
    </div>
  );
}

export default TagItem;
