import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Tag, ShoppingBag, Users, LogOut, Menu, X, Store, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const NAV = [
  { to: '/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard', end: true },
  { to: '/admin/produtos', icon: <Package size={18} />, label: 'Produtos' },
  { to: '/admin/categorias', icon: <Tag size={18} />, label: 'Categorias' },
  { to: '/admin/pedidos', icon: <ShoppingBag size={18} />, label: 'Pedidos' },
  { to: '/admin/clientes', icon: <Users size={18} />, label: 'Clientes' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() { logout(); navigate('/'); }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-navy text-white">
      <div className="p-5 border-b border-white/10">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white font-black text-lg">S</div>
          <div>
            <p className="font-black text-sm leading-none text-white">SPORT STORE</p>
            <p className="text-white/50 text-xs">Painel Admin</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `admin-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link to="/" target="_blank" className="admin-link text-sm opacity-80">
          <Store size={16} /> Ver Loja
        </Link>
        <button onClick={handleLogout} className="admin-link w-full text-left text-red-400 hover:bg-red-500 hover:text-white">
          <LogOut size={16} /> Sair
        </button>
        <div className="px-4 pt-2 border-t border-white/10">
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <p className="text-xs text-white/50 truncate">{user?.email}</p>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-60 lg:shrink-0 h-full">
        <div className="w-full"><Sidebar /></div>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <div className="fixed left-0 top-0 h-full w-60 z-50 lg:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-1 text-sm text-gray-500 flex-1">
            <span>Admin</span>
            <ChevronRight size={14} />
            <span className="text-gray-900 font-medium">Painel</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0)}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
