import { useState, useEffect } from 'react';
import { Eye, X, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const STATUS_LABELS = {
  pending: 'Aguardando', confirmed: 'Confirmado', processing: 'Processando',
  shipped: 'Enviado', delivered: 'Entregue', cancelled: 'Cancelado'
};
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await api.get('/orders', { params });
      setOrders(data.orders);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [filter]);

  async function updateStatus(id, status) {
    setUpdating(id);
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Status atualizado!');
      load();
      if (selected?.id === id) setSelected(s => ({ ...s, status }));
    } catch { toast.error('Erro ao atualizar status'); }
    finally { setUpdating(null); }
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Pedidos</h1>
          <p className="text-gray-500 text-sm">{orders.length} pedidos</p>
        </div>
        <button onClick={load} className="btn-ghost flex items-center gap-2"><RefreshCw size={16} /> Atualizar</button>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {['all', ...STATUSES].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === s ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {s === 'all' ? 'Todos' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Pedido</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Cliente</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Data</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600">Total</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan="6" className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan="6" className="px-4 py-12 text-center text-gray-400">Nenhum pedido encontrado</td></tr>
              ) : orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">#{order.order_number}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{order.user_name || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {new Date(order.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={e => updateStatus(order.id, e.target.value)}
                      disabled={updating === order.id}
                      className={`text-xs font-semibold rounded-full px-2 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary status-${order.status}`}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-primary">
                    R$ {order.total?.toFixed(2).replace('.', ',')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelected(order)} className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-4 shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="font-bold text-lg">Pedido #{selected.order_number}</h2>
                <span className={`badge status-${selected.status} mt-1`}>{STATUS_LABELS[selected.status]}</span>
              </div>
              <button onClick={() => setSelected(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-5">
              {/* Customer */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="font-semibold text-gray-900 mb-2">Cliente</p>
                  <p className="text-gray-700">{selected.user_name}</p>
                  <p className="text-gray-500">{selected.user_email}</p>
                  {selected.user_phone && <p className="text-gray-500">{selected.user_phone}</p>}
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="font-semibold text-gray-900 mb-2">Entrega</p>
                  {(() => {
                    const addr = (() => { try { return JSON.parse(selected.shipping_address || '{}'); } catch { return {}; } })();
                    return (
                      <div className="text-gray-600 text-xs space-y-0.5">
                        <p>{addr.street}, {addr.number}</p>
                        {addr.complement && <p>{addr.complement}</p>}
                        <p>{addr.neighborhood} - {addr.city}/{addr.state}</p>
                        <p>CEP: {addr.cep}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="font-semibold text-gray-900 mb-3">Produtos</p>
                <div className="space-y-2">
                  {((() => { try { return JSON.parse(selected.items || '[]'); } catch { return []; } })()).map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-sm">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-gray-500 text-xs">Qtd: {item.quantity} × R$ {item.price?.toFixed(2).replace('.', ',')}</p>
                      </div>
                      <p className="font-bold text-primary shrink-0">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>R$ {selected.subtotal?.toFixed(2).replace('.', ',')}</span></div>
                <div className="flex justify-between text-gray-600"><span>Frete</span><span>{selected.shipping_cost === 0 ? 'Grátis' : `R$ ${selected.shipping_cost?.toFixed(2).replace('.', ',')}`}</span></div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100"><span>Total</span><span className="text-primary">R$ {selected.total?.toFixed(2).replace('.', ',')}</span></div>
              </div>

              {/* Update status */}
              <div className="border-t border-gray-100 pt-4">
                <p className="font-semibold text-gray-900 mb-2">Alterar Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      disabled={selected.status === s || updating === selected.id}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${selected.status === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50'}`}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
