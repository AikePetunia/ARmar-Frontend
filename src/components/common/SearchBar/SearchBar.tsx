import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import type { PriceFilters } from "@components/Filters/filterOptions";
import {
  EXTRA_TAGS,
  readTags,
  tagging1,
  tagging2,
} from "@components/Filters/tags";
import { TagItem } from "./TagItem/TagItem";
import TagInputs from "./TagInputs/TagInputs";
import { SearchInput } from "./SearchInput/SearchInput";

import "./SearchBar.css";

export function SearchBar() {
  // const [errorMessage, setErrorMessage] = useState("");
  const [searchParams] = useSearchParams();
  const [isFloating, setIsFloating] = useState(false);
  const [taggingOpened, setTaggingOpened] = useState(false);
  const [text, setText] = useState(searchParams.get("q") ?? "");

  // El estado vive aca para que no se pierda al cerrar el panel.
  // Las etiquetas van a la URL, pero el backend todavia no filtra por ellas.
  const [activeTags, setActiveTags] = useState(() =>
    readTags(searchParams).filter((t) => !EXTRA_TAGS.includes(t)),
  );
  const [extraTags, setExtraTags] = useState(() =>
    readTags(searchParams).filter((t) => EXTRA_TAGS.includes(t)),
  );
  const [filters, setFilters] = useState<PriceFilters>({
    sort: searchParams.get("sort") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    province: searchParams.get("province") ?? "",
  });

  // En /search los filtros se manejan en la barra lateral: aca no hay panel,
  // y una busqueda nueva conserva lo que ya esta en la URL.
  const isSearchPage = useLocation().pathname === "/search";
  const searchFilters = isSearchPage
    ? {
        sort: searchParams.get("sort") ?? "",
        minPrice: searchParams.get("minPrice") ?? "",
        maxPrice: searchParams.get("maxPrice") ?? "",
        province: searchParams.get("province") ?? "",
      }
    : filters;
  const searchTags = isSearchPage
    ? readTags(searchParams)
    : [...new Set([...activeTags, ...extraTags])];

  // alcanza con texto, una etiqueta, un orden, un precio o una provincia para poder buscar
  const canSearch =
    !text.includes("*") &&
    (text.trim() !== "" ||
      searchTags.length > 0 ||
      Object.values(searchFilters).some(Boolean));

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<() => void>(null);

  const toggleTag = (tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  // Cierra el panel al tocar afuera o con Escape. No se usa onBlur porque
  // tocar un select o una etiqueta del panel le saca el foco al input.
  useEffect(() => {
    if (!taggingOpened) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setTaggingOpened(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTaggingOpened(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [taggingOpened]);

   useEffect(() => {
     const onScroll = () => {
       setIsFloating(window.scrollY > 40);
     };

     onScroll();
     window.addEventListener("scroll", onScroll, { passive: true });

     return () => window.removeEventListener("scroll", onScroll);
   }, []);

  
  return (
    <>
      <div
        ref={wrapperRef}
        className={`sb__search-wrapper
           ${isFloating ? "floating" : ""} 
        `}
      >
        <div className="sb__input-container">
          <SearchInput
            text={text}
            onTextChange={setText}
            filters={searchFilters}
            tags={searchTags}
            inputRef={inputRef}
            submitRef={submitRef}
            onOpen={() => setTaggingOpened(true)}
            onSearch={() => setTaggingOpened(false)}
          />
          {!isSearchPage && (
            <div className="sb__toggle-tagging">
              <button
                type="button"
                onClick={() => setTaggingOpened(!taggingOpened)}
                aria-label="Mostrar filtros"
                aria-expanded={taggingOpened}
              >
                <i className="fa-solid fa-caret-down" style={{ padding: 0 }}></i>
              </button>
            </div>
          )}
        </div>

        {taggingOpened && !isSearchPage && (
          <div className="sb__dropdown">
            <div className="sb__tagging">
              <div className="sb__tagging-1">
                <h2>Busco |</h2>
                {tagging1.map(({ type, icon }) => (
                  <TagItem
                    key={type}
                    type={type}
                    icon={icon}
                    tagging={1}
                    selected={activeTags.includes(type)}
                    onToggle={() => toggleTag(type)}
                  />
                ))}
              </div>
              <br />
              <div className="sb__tagging-2">
                <h2>En |</h2>
                {tagging2.map(({ type, icon }) => (
                  <TagItem
                    key={type}
                    type={type}
                    icon={icon}
                    tagging={2}
                    selected={activeTags.includes(type)}
                    onToggle={() => toggleTag(type)}
                  />
                ))}
              </div>
              <div className="other-tags">
                <TagInputs
                  selectedTags={extraTags}
                  onTagsChange={setExtraTags}
                  filters={filters}
                  onFiltersChange={setFilters}
                  onSubmit={() => submitRef.current?.()}
                />
              </div>
            </div>
            {/* Pestaña al costado del panel. Va fuera de .sb__tagging
                porque el scroll del panel la recortaria. */}
            <button
              type="button"
              className="sb__search-tab"
              disabled={!canSearch}
              onClick={() => submitRef.current?.()}
              aria-label="Buscar"
              title={canSearch ? "Buscar" : "Escribí algo o elegí un filtro"}
            >
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
        )}
        {/* errorMessage && <p className="sb__error">{errorMessage}</p> */}
      </div>
    </>
  );
}

export default SearchBar;
