import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, Search, LayoutGrid, LayoutList } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const featured = searchParams.get('featured') || '';
  const best_seller = searchParams.get('best_seller') || '';
  const page = Number(searchParams.get('page')) || 1;

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {});
    api.get('/products/brands').then(r => setBrands(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 16 };
    if (category) params.category = category;
    if (search) params.search = search;
    if (brand) params.brand = brand;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (featured) params.featured = featured;
    if (best_seller) params.best_seller = best_seller;

    api.get('/products', { params })
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); setPages(r.data.pages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, search, brand, minPrice, maxPrice, featured, best_seller, page]);

  function setParam(key, value) {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  }

  function clearFilters() {
    setSearchParams({});
    setLocalMin('');
    setLocalMax('');
  }

  function applyPrice() {
    const p = new URLSearchParams(searchParams);
    if (localMin) p.set('minPrice', localMin); else p.delete('minPrice');
    if (localMax) p.set('maxPrice', localMax); else p.delete('maxPrice');
    p.delete('page');
    setSearchParams(p);
  }

  const activeFilters = [category, search, brand, minPrice, maxPrice, featured, best_seller].filter(Boolean).length;
  const currentCategory = categories.find(c => c.slug === category);

  const PageTitle = () => {
    if (search) return <>Resultados para <span className="text-primary">"{search}"</span></>;
    if (currentCategory) return <>{currentCategory.icon} {currentCategory.name}</>;
    if (featured === '1') return <>⭐ Produtos em Destaque</>;
    if (best_seller === '1') return <>🔥 Mais Vendidos</>;
    return <>Todos os Produtos</>;
  };

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-primary transition-colors">Início</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium"><PageTitle /></span>
      </nav>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`shrink-0 w-64 ${filtersOpen ? 'block' : 'hidden lg:block'} fixed lg:static inset-0 z-40 lg:z-auto bg-white lg:bg-transparent p-6 lg:p-0 overflow-y-auto`}>
          <div className="lg:hidden flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Filtros</h3>
            <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
          </div>

          {/* Category filter */}
          <div className="mb-6">
            <h4 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wider">Categoria</h4>
            <div className="space-y-1">
              <button
                onClick={() => setParam('category', '')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!category ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                Todos os Produtos
              </button>
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setParam('category', c.slug)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${category === c.slug ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="flex items-center gap-2">{c.icon} {c.name}</span>
                  <span className="text-xs text-gray-400">{c.product_count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price filter */}
          <div className="mb-6 border-t border-gray-100 pt-6">
            <h4 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wider">Preço</h4>
            <div className="flex gap-2 mb-2">
              <input type="number" placeholder="Mín" value={localMin} onChange={e => setLocalMin(e.target.value)}
                className="input-field py-2 text-sm" />
              <input type="number" placeholder="Máx" value={localMax} onChange={e => setLocalMax(e.target.value)}
                className="input-field py-2 text-sm" />
            </div>
            <button onClick={applyPrice} className="w-full btn-primary py-2 text-sm">Aplicar</button>
          </div>

          {/* Brand filter */}
          {brands.length > 0 && (
            <div className="mb-6 border-t border-gray-100 pt-6">
              <h4 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wider">Marca</h4>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {brands.map(b => (
                  <button
                    key={b}
                    onClick={() => setParam('brand', brand === b ? '' : b)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${brand === b ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeFilters > 0 && (
            <button onClick={clearFilters} className="w-full btn-outline py-2 text-sm">
              Limpar Filtros ({activeFilters})
            </button>
          )}
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900"><PageTitle /></h1>
              <p className="text-gray-500 text-sm mt-0.5">{total} produtos encontrados</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                <SlidersHorizontal size={16} />
                Filtros {activeFilters > 0 && `(${activeFilters})`}
              </button>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilters > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {search && <FilterChip label={`"${search}"`} onRemove={() => setParam('search', '')} />}
              {currentCategory && <FilterChip label={currentCategory.name} onRemove={() => setParam('category', '')} />}
              {brand && <FilterChip label={brand} onRemove={() => setParam('brand', '')} />}
              {(minPrice || maxPrice) && <FilterChip label={`R$${minPrice || '0'} - R$${maxPrice || '∞'}`} onRemove={() => { setParam('minPrice', ''); setParam('maxPrice', ''); setLocalMin(''); setLocalMax(''); }} />}
              {featured === '1' && <FilterChip label="Em Destaque" onRemove={() => setParam('featured', '')} />}
              {best_seller === '1' && <FilterChip label="Mais Vendidos" onRemove={() => setParam('best_seller', '')} />}
            </div>
          )}

          {/* Products grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-2xl" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded" />
                    <div className="h-6 bg-gray-200 rounded w-1/2 mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Nenhum produto encontrado</h3>
              <p className="text-gray-500 mb-6">Tente ajustar os filtros ou buscar por outro termo</p>
              <button onClick={clearFilters} className="btn-primary">Limpar Filtros</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {[...Array(pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setParam('page', String(i + 1))}
                  className={`w-10 h-10 rounded-lg font-medium text-sm transition-colors ${page === i + 1 ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile filter overlay */}
      {filtersOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setFiltersOpen(false)} />}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-1.5 bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-primary-700"><X size={14} /></button>
    </span>
  );
}
