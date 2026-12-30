import { useState } from "react";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
};

function buildPageList(current: number, total: number): (number | "...")[] {
  const pages: (number | "...")[] = [];
  let last = 0;

  for (let page = 1; page <= total; page++) {
    const isEdge = page === 1 || page === total;
    const isNearCurrent = page >= current - 1 && page <= current + 1;
    if (!isEdge && !isNearCurrent) continue;

    if (last && page - last > 1) pages.push("...");
    pages.push(page);
    last = page;
  }

  return pages;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const [pageDraft, setPageDraft] = useState("");

  if (totalPages <= 1) return null;

  const pageList = buildPageList(page, totalPages);

  const jumpToDraftPage = () => {
    const target = Number(pageDraft);
    if (!Number.isInteger(target) || target < 1) return;
    onPageChange(target);
    setPageDraft("");
  };

  return (
    <nav className="sr__pagination-wrapper" aria-label="Paginado">
      <div className="sr__more-container">
        <button
          className="sr__pagination"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <i
            className="fa-solid fa-forward"
            style={{ transform: "rotate(180deg)" }}
          ></i>
        </button>

        {pageList.map((item, index) =>
          item === "..." ? (
            <span key={`gap-${index}`} className="sr__page-gap">
              …
            </span>
          ) : (
            <button
              key={item}
              className={`sr__page-count ${item === page ? "active" : ""}`}
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </button>
          ),
        )}

        <button
          className="sr__pagination"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Página siguiente"
        >
          <i className="fa-solid fa-forward"></i>
        </button>
      </div>

      {totalPages > 7 && (
        <div className="sr__page-jump">
          <label htmlFor="sr__page-jump-input">Ir a la página</label>
          <input
            id="sr__page-jump-input"
            type="number"
            min={1}
            max={totalPages}
            inputMode="numeric"
            placeholder={`1 - ${totalPages}`}
            value={pageDraft}
            onChange={(e) => setPageDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") jumpToDraftPage();
            }}
            className="generic-input"
          />
          <button onClick={jumpToDraftPage} disabled={!pageDraft}>
            Ir
          </button>
        </div>
      )}
    </nav>
  );
}
