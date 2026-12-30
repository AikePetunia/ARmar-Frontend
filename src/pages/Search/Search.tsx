import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@components/common/Navbar/Navbar";
import { Footer } from "@components/common/Footer/Footer";
import { ProductModal } from "@components/common/ProductModal/ProductModal";
import { Filters } from "@components/Filters/Filters";
import { ActiveFilters, RemoveFilters } from "@components/Filters/ActiveFilters";
import { NotFound } from "@components/common/NotFound/NotFound";
import { Loading } from "@components/common/Loading/Loading.tsx";
import NotFound404 from "../NotFound404/NotFound404";
import { useSearchProducts } from "@/hooks/useProducts";
import {
  SEARCH_LIMIT,
  useSearchQueryParams,
} from "@/hooks/useSearchQueryParams";
import { Pagination } from "./Pagination";
import "./Search.css";

export function Search() {
  const navigate = useNavigate();
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const { params, query, page, canSearch, filtersKey, setPage } =
    useSearchQueryParams();

  useEffect(() => {
    if (!canSearch) {
      navigate("/");
    }
  }, [canSearch, navigate]);

  const { data, isPending, isFetching, isPlaceholderData, error } =
    useSearchProducts(params, canSearch);

  const products = data?.hits ?? [];
  const facets = data?.facets ?? null;
  const totalHits = data?.estimatedTotalHits ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalHits / SEARCH_LIMIT));

  const goToPage = (nextPage: number) => {
    const target = Math.min(Math.max(nextPage, 1), totalPages);
    if (target === page) return;
    setPage(target, { scroll: true });
  };

  // Si la URL trae una pagina fuera de rango (?page=555 con 3 paginas), se
  // corrige a la ultima disponible en vez de mostrar una lista vacia.
  useEffect(() => {
    if (isPlaceholderData || totalHits === 0 || page <= totalPages) return;
    setPage(totalPages, { replace: true });
  }, [isPlaceholderData, page, totalPages, totalHits, setPage]);

  // Al cambiar solo los filtros se deja la pantalla puesta, asi el panel no
  // pierde el scroll ni el foco en cada click.
  if (isPending) {
    return <Loading message="productos..." type="" />;
  }
  if (error) return <NotFound404 />;

  const isPhone = window.innerWidth <= 768;

  return (
    <>
      <Navbar />
      {/* sin resultados no hay panel: los filtros se quitan desde el aviso */}
      {totalHits === 0 ? (
        <div
          className={`sr__container error${isFetching ? " updating" : ""}`}
          aria-busy={isFetching}
        >
          <NotFound message="No se encontraron productos ):" query={query}>
            <RemoveFilters />
          </NotFound>
        </div>
      ) : (
        <>
          {isPhone && (
            <>
              <button
                onClick={() => setShowMobileFilter(!showMobileFilter)}
                className="sr__filter-mobile"
              >
                <i className="fa-solid fa-sliders"></i> Filtros
              </button>

              <div className="sr__filter-mobile-container">
                {showMobileFilter && (
                  <Filters
                    key={filtersKey}
                    facets={facets}
                    onApply={() => setShowMobileFilter(false)}
                  />
                )}
              </div>
            </>
          )}

          <div className="sr__container">
            {!isPhone && <Filters key={filtersKey} facets={facets} />}

            <div
              className={`sr__results${isFetching ? " updating" : ""}`}
              aria-busy={isFetching}
            >
              <ActiveFilters total={totalHits} />
              <div className="pm__grid">
                {products.map((product) => (
                  <ProductModal
                    key={product.listing_id}
                    listing_id={product.listing_id}
                    store_id={product.store_id}
                    store_url={product.store_url}
                    trust_factor={product.trust_factor}
                    product_url={product.product_url}
                    image_url={product.image_url}
                    title_raw={product.title_raw}
                    last_price={product.last_price}
                    store_image_url={product.store_image_url}
                  />
                ))}
              </div>
            </div>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </>
      )}

      <Footer />
    </>
  );
}

export default Search;
