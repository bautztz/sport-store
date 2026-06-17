import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, ChevronDown, LogOut, Package, Settings, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import api from '../api/axios';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems, setIsOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  useEffect(() => {
    function handleClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/produtos?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      {/* Top bar */}
      <div className="bg-navy text-white text-xs py-2 hidden md:block">
        <div className="page-container flex justify-between items-center">
          <span>📦 Frete grátis em compras acima de R$199</span>
          <div className="flex gap-4">
            <span>📞 (11) 3000-0000</span>
            <span>✉️ contato@sportstore.com.br</span>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <nav className={`bg-white sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? 'shadow-md' : 'shadow-sm'}`}>
        <div className="page-container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white font-black text-lg leading-none">S</div>
              <div className="hidden sm:block">
                <span className="font-black text-xl text-primary leading-none">SPORT</span>
                <span className="font-black text-xl text-navy leading-none"> STORE</span>
              </div>
            </Link>

            {/* Desktop nav links */}
            <div className="hidden lg:flex items-center gap-1">
              <Link to="/produtos" className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                Todos os Produtos
              </Link>
              {categories.slice(0, 5).map(c => (
                <Link key={c.id} to={`/produtos?category=${c.slug}`} className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap">
                  {c.name}
                </Link>
              ))}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <div className="relative" ref={searchRef}>
                {searchOpen ? (
                  <form onSubmit={handleSearch} className="flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Buscar produtos..."
                      className="w-48 sm:w-64 input-field py-1.5 text-sm"
                    />
                    <button type="submit" className="p-2 text-primary hover:bg-red-50 rounded-lg">
                      <Search size={18} />
                    </button>
                    <button type="button" onClick={() => setSearchOpen(false)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                      <X size={18} />
                    </button>
                  </form>
                ) : (
                  <button onClick={() => setSearchOpen(true)} className="p-2 text-gray-600 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                    <Search size={20} />
                  </button>
                )}
              </div>

              {/* Cart */}
              <button onClick={() => setIsOpen(true)} className="relative p-2 text-gray-600 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </button>

              {/* User */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-2 text-gray-600 hover:text-primary hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} className={`hidden sm:block transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 animate-fade-in z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-primary transition-colors">
                          <LayoutDashboard size={15} /> Painel Admin
                        </Link>
                      )}
                      <Link to="/perfil" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-primary transition-colors">
                        <User size={15} /> Meu Perfil
                      </Link>
                      <Link to="/pedidos" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-primary transition-colors">
                        <Package size={15} /> Meus Pedidos
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut size={15} /> Sair
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                  <User size={18} />
                  <span className="hidden sm:block">Entrar</span>
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 text-gray-600 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white animate-fade-in">
            <div className="page-container py-4 flex flex-col gap-1">
              <Link to="/produtos" className="px-4 py-3 text-sm font-semibold text-gray-900 hover:text-primary hover:bg-red-50 rounded-lg transition-colors">
                Todos os Produtos
              </Link>
              {categories.map(c => (
                <Link key={c.id} to={`/produtos?category=${c.slug}`} className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-primary hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2">
                  <span>{c.icon}</span> {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
