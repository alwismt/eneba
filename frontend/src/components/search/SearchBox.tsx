import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSearch } from "../../hooks/useSearch";
import { getProductPath } from "../../utils/productRoutes";
import { Icon } from "../common/Icon";

interface SearchBoxProps {
  menuOpen: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function SearchBox({ menuOpen, mobileOpen, onMobileClose }: SearchBoxProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(searchQuery);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const open = !menuOpen && (focused || mobileOpen);
  const normalizedQuery = query.trim().toLowerCase();
  const search = useSearch(normalizedQuery);
  const suggestions = search.data?.items ?? [];
  const resultCount = search.data?.totalItems ?? 0;

  useEffect(() => {
    if (mobileOpen) inputRef.current?.focus();
  }, [mobileOpen]);

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!menuOpen) return;

    setFocused(false);
    onMobileClose();
    inputRef.current?.blur();
  }, [menuOpen, onMobileClose]);

  const closeSearch = () => {
    setFocused(false);
    onMobileClose();
  };

  const openResults = (searchValue = query) => {
    const value = searchValue.trim();
    if (!value) return;
    closeSearch();
    navigate(`/store?q=${encodeURIComponent(value)}`);
  };

  const chooseTrendingSearch = (term: string) => {
    setQuery(term);
    openResults(term);
  };

  return (
    <>
      {open && (
        <button className="search-backdrop" onClick={closeSearch} aria-label="Close search" />
      )}
      <div
        className={`search-experience ${open ? "is-open" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      >
        <label className="search">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            aria-label="Search"
            placeholder="Search for games, top-ups and more"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch();
              if (event.key === "Enter") openResults();
            }}
          />
          {(query || mobileOpen) && (
            <button
              type="button"
              className="search-clear"
              onClick={() => (query ? setQuery("") : closeSearch())}
              aria-label={query ? "Clear search" : "Close search"}
            >
              <Icon name="close" size={20} />
            </button>
          )}
        </label>

        {open && (
          <div className="search-dropdown">
            {!normalizedQuery ? (
              <div className="trending-searches">
                <h2>Trending searches</h2>
                {search.trendingLoading ? (
                  <p className="search-empty" role="status">
                    Loading trending searches…
                  </p>
                ) : search.trendingError ? (
                  <p className="search-empty" role="alert">
                    Trending searches couldn’t load.{" "}
                    <button onClick={search.retryTrending}>Try again</button>
                  </p>
                ) : search.trendingSearches.length ? (
                  search.trendingSearches.map((item) => (
                    <button
                      type="button"
                      onClick={() => chooseTrendingSearch(item.query)}
                      key={item.query}
                    >
                      <Icon name="arrowRight" size={17} />
                      <span>{item.query}</span>
                    </button>
                  ))
                ) : (
                  <p className="search-empty">No trending searches yet.</p>
                )}
              </div>
            ) : (
              <div className="search-suggestions">
                {search.loading ? (
                  <p className="search-empty" role="status">
                    Searching products…
                  </p>
                ) : search.error ? (
                  <p className="search-empty" role="alert">
                    Search results couldn’t load.
                  </p>
                ) : suggestions.length ? (
                  suggestions.map((product) => (
                    <Link to={getProductPath(product)} onClick={closeSearch} key={product.title}>
                      <img src={product.image} alt="" />
                      <span className="search-suggestion-copy">
                        <small>Digital good</small>
                        <strong>{product.title}</strong>
                      </span>
                      <span className="search-suggestion-price">
                        <small>From {product.oldPrice && <del>{product.oldPrice}</del>}</small>
                        <strong>{product.price}</strong>
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="search-empty">No matching products found.</p>
                )}
                <Link
                  className="search-all-results"
                  to={`/store?q=${encodeURIComponent(query)}`}
                  onClick={closeSearch}
                >
                  Show all {resultCount} results
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
