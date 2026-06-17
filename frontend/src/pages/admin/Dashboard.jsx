import { useState, useEffect } from 'react';
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUS_LABELS = {
  pending: 'Aguardando', confirmed: 'Confirmado', processing: 'Processando',
  shipped: 'Enviado', delivered: 'Entregue', cancelled: 'Cancelado'
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/stats')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="card p-6 h-28 bg-gray-100" />)}
      </div>
    </div>
  );

  const cards = [
    { label: 'Total de Pedidos', value: stats?.totalOrders || 0, icon: <ShoppingBag size={24} />, color: 'bg-blue-500', change: '+12%' },
    { label: 'Receita Total', value: `R$ ${(stats?.totalRevenue || 0).toFixed(2).replace('.', ',')}`, icon: <DollarSign size={24} />, color: 'bg-green-500', change: '+8%' },
    { label: 'Produtos', value: stats?.totalProducts || 0, icon: <Package size={24} />, color: 'bg-primary', change: '+3' },
    { label: 'Clientes', value: stats?.totalCustomers || 0, icon: <Users size={24} />, color: 'bg-purple-500', change: '+25' },
  ];

  const statusColors = {
    pending: 'bg-yellow-500', confirmed: 'bg-blue-500', processing: 'bg-indigo-500',
    shipped: 'bg-purple-500', delivered: 'bg-green-500', cancelled: 'bg-red-500'
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Visão geral da sua loja</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center text-white`}>
                {card.icon}
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
                <TrendingUp size={11} /> {card.change}
              </span>
            </div>
            <p className="text-2xl font-black text-gray-900">{card.value}</p>
            <p className="text-gray-500 text-sm mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-900">Pedidos Recentes</h2>
            <Link to="/admin/pedidos" className="text-primary text-sm hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left pb-3 font-semibold text-gray-600">Pedido</th>
                  <th className="text-left pb-3 font-semibold text-gray-600">Cliente</th>
                  <th className="text-left pb-3 font-semibold text-gray-600">Status</th>
                  <th className="text-right pb-3 font-semibold text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(stats?.recentOrders || []).map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 font-medium text-gray-900">#{order.order_number}</td>
                    <td className="py-3 text-gray-600">{order.user_name || 'N/A'}</td>
                    <td className="py-3">
                      <span className={`badge status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
                    </td>
                    <td className="py-3 text-right font-bold text-primary">R$ {order.total?.toFixed(2).replace('.', ',')}</td>
                  </tr>
                ))}
                {(!stats?.recentOrders?.length) && (
                  <tr><td colSpan="4" className="py-8 text-center text-gray-400">Nenhum pedido ainda</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status breakdown */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-5">Pedidos por Status</h2>
          <div className="space-y-3">
            {(stats?.statusCounts || []).map(s => (
              <div key={s.status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{STATUS_LABELS[s.status] || s.status}</span>
                  <span className="font-bold">{s.count}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${statusColors[s.status] || 'bg-gray-400'}`}
                    style={{ width: `${Math.min((s.count / (stats?.totalOrders || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
            {(!stats?.statusCounts?.length) && <p className="text-gray-400 text-sm text-center py-4">Sem dados ainda</p>}
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
            <Link to="/admin/produtos" className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors group">
              <span className="text-sm font-medium">Gerenciar Produtos</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/admin/categorias" className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors group">
              <span className="text-sm font-medium">Gerenciar Categorias</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
