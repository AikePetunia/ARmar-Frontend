import { useEffect, useImperativeHandle, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchInput.css";
import {
  normalizeFilters,
  type PriceFilters,
} from "@components/Filters/filterOptions";
import { writeProductTags } from "@components/Filters/productTags";
import { isProductTag, toProductTags } from "@components/Filters/tags";

const messages = [
  "Ryzen 5 7600X...",
  "Quest 2 VR...",
  "3090...",
  "32Gb Ram...",
  "Silla ergonomica...",
  "Hatsune Miku...",
];

type SearchInputProps = {
  text: string;
  onTextChange: (text: string) => void;
  filters: PriceFilters;
  tags: string[];
  inputRef: React.RefObject<HTMLInputElement | null>;
  submitRef: React.RefObject<(() => void) | null>;
  onOpen: () => void;
  onSearch: () => void;
};

export function SearchInput({
  text,
  onTextChange,
  filters,
  tags,
  inputRef,
  submitRef,
  onOpen,
  onSearch,
}: SearchInputProps) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isDeleting && subIndex === 0) {
      setIsDeleting(false);
      setIndex((prev) => (prev + 1) % messages.length);
      return;
    }

    if (!isDeleting && subIndex === messages[index].length) {
      const timeout = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(
      () => {
        setSubIndex((prev) => prev + (isDeleting ? -1 : 1));
      },
      isDeleting ? 30 : 100,
    );
    return () => clearTimeout(timeout);
  }, [subIndex, isDeleting, index]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onTextChange(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      executeSearch();
    }
  };

  const handleClick = (/* event: React.MouseEvent<HTMLButtonElement> */) => {
    executeSearch();
  };

  const executeSearch = () => {
    const query = text.trim();
    const hasFilters = tags.length > 0 || Object.values(filters).some(Boolean);
    if (query.includes("*") || (query === "" && !hasFilters)) {
      // sin texto ni filtros no hay busqueda: se deja el cursor en el campo
      inputRef.current?.focus();
      return;
    }

    const params = new URLSearchParams();
    if (query) params.set("q", query);
    Object.entries(normalizeFilters(filters)).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const storeTags = tags.filter((tag) => !isProductTag(tag));
    if (storeTags.length) params.set("tags", storeTags.join(","));
    writeProductTags(params, toProductTags(tags));

    inputRef.current?.blur();
    onSearch();
    navigate(`/search?${params}`);
  };

  // Para que Enter en los campos de precio tambien busque.
  useImperativeHandle(submitRef, () => executeSearch);

  return (
    <>
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        onFocus={onOpen}
        onClick={onOpen}
        placeholder={messages[index].substring(0, subIndex)}
        aria-label="Search"
        className="sb__search-input"
        value={text}
        onChange={handleChange}
        required
        onKeyDown={handleKeyDown}
      />

      <button
        onClick={handleClick}
        aria-label="Buscar"
        style={{ padding: "0px", background: "transparent" }}
      >
        <i className="fa-solid fa-magnifying-glass search-icon"></i>
      </button>
    </>
  );
}

export default SearchInput;
