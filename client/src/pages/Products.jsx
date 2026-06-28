import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../services/api';
import ProductGrid from '../components/ProductGrid';
import SearchBar from '../components/SearchBar';
import { FiFilter, FiX } from 'react-icons/fi';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    gender: searchParams.get('gender') || '',
  });

  const categories = ['Footwear', 'T-Shirts', 'Jackets', 'Dresses', 'Tops', 'Pants', 'Hoodies', 'Bags', 'Accessories', 'Activewear'];
  const genders = ['Men', 'Women', 'Unisex', 'Kids'];

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 12 };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.gender) params.gender = filters.gender;

      const { data } = await getProducts(params);
      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Sync URL params
  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.gender) params.gender = filters.gender;
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  const handleSearch = useCallback((query) => {
    setFilters((prev) => ({ ...prev, search: query }));
    setPage(1);
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? '' : value,
    }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters({ search: '', category: '', gender: '' });
    setPage(1);
  };

  const hasActiveFilters = filters.category || filters.gender || filters.search;

  return (
    <div className="products-page">
      <div className="container py-4">
        {/* Header */}
        <div className="products-header">
          <div>
            <h1 className="page-title">All Products</h1>
            <p className="text-secondary">{total} products found</p>
          </div>
          <button
            className="btn btn-filter-toggle d-lg-none"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter /> Filters
          </button>
        </div>

        <div className="row g-4">
          {/* Sidebar Filters */}
          <div className={`col-lg-3 ${showFilters ? 'filter-open' : 'filter-closed'}`}>
            <div className="filter-sidebar">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0 fw-bold">Filters</h5>
                {hasActiveFilters && (
                  <button className="btn btn-sm btn-link text-danger p-0" onClick={clearAllFilters}>
                    Clear All
                  </button>
                )}
                <button className="btn-close d-lg-none" onClick={() => setShowFilters(false)}></button>
              </div>

              {/* Search */}
              <div className="mb-4">
                <SearchBar onSearch={handleSearch} />
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <h6 className="filter-group-title">Category</h6>
                <div className="filter-options">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`filter-chip ${filters.category === cat ? 'active' : ''}`}
                      onClick={() => handleFilterChange('category', cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gender Filter */}
              <div className="filter-group">
                <h6 className="filter-group-title">Gender</h6>
                <div className="filter-options">
                  {genders.map((g) => (
                    <button
                      key={g}
                      className={`filter-chip ${filters.gender === g ? 'active' : ''}`}
                      onClick={() => handleFilterChange('gender', g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="col-lg-9">
            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="active-filters mb-3">
                {filters.search && (
                  <span className="active-filter-tag">
                    Search: "{filters.search}"
                    <FiX onClick={() => setFilters((prev) => ({ ...prev, search: '' }))} />
                  </span>
                )}
                {filters.category && (
                  <span className="active-filter-tag">
                    {filters.category}
                    <FiX onClick={() => setFilters((prev) => ({ ...prev, category: '' }))} />
                  </span>
                )}
                {filters.gender && (
                  <span className="active-filter-tag">
                    {filters.gender}
                    <FiX onClick={() => setFilters((prev) => ({ ...prev, gender: '' }))} />
                  </span>
                )}
              </div>
            )}

            <ProductGrid products={products} loading={loading} />

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="pagination-wrapper mt-4">
                <ul className="pagination justify-content-center">
                  <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage(page - 1)}>Previous</button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                    </li>
                  ))}
                  <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage(page + 1)}>Next</button>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
