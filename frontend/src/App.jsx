import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import { useCart } from './contexts/CartContext';

function StorePage({ children }) {
  const { setIsOpen } = useCart();
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Store pages */}
      <Route path="/" element={<StorePage><Home /></StorePage>} />
      <Route path="/produtos" element={<StorePage><Products /></StorePage>} />
      <Route path="/produtos/:id" element={<StorePage><ProductDetail /></StorePage>} />
      <Route path="/carrinho" element={<StorePage><Cart /></StorePage>} />
      <Route path="/login" element={<StorePage><Login /></StorePage>} />
      <Route path="/cadastro" element={<StorePage><Register /></StorePage>} />
      <Route path="/checkout" element={<ProtectedRoute><StorePage><Checkout /></StorePage></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><StorePage><Profile /></StorePage></ProtectedRoute>} />
      <Route path="/pedidos" element={<ProtectedRoute><StorePage><Orders /></StorePage></ProtectedRoute>} />

      {/* Admin pages */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="produtos" element={<AdminProducts />} />
        <Route path="categorias" element={<AdminCategories />} />
        <Route path="pedidos" element={<AdminOrders />} />
        <Route path="clientes" element={<AdminUsers />} />
      </Route>
    </Routes>
  );
}
