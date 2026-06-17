import { useState, useEffect } from 'react';
import { Package, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import api from '../api/axios';

const STATUS_LABELS = {
  pending: 'Aguardando', confirmed: 'Confirmado', processing: 'Processando',
  shipped: 'Enviado', delivered: 'Entregue', cancelled: 'Cancelado'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/orders/my')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function statusClass(s) {
    return `status-${s}`;
  }

  if (loading) return (
    <div className="page-container py-10 animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="card p-6 h-24 bg-gray-100" />)}
    </div>
  );

  return (
    <div className="page-container py-10 max-w-4xl animate-fade-in">
      <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
        <Package size={28} className="text-primary" /> Meus Pedidos
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={48} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Nenhum pedido encontrado</h2>
          <p className="text-gray-500 mb-6">Você ainda não realizou nenhum pedido.</p>
          <a href="/produtos" className="btn-primary">Ir às compras</a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const items = (() => { try { return JSON.parse(order.items || '[]'); } catch { return []; } })();
            const address = (() => { try { return JSON.parse(order.shipping_address || '{}'); } catch { return {}; } })();
            const isExpanded = expanded === order.id;

            return (
              <div key={order.id} className="card overflow-hidden">
                <div
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : order.id)}
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-bold text-gray-900 flex items-center gap-2">
                        #{order.order_number}
                        <span className={`badge ${statusClass(order.status)} ml-1`}>{STATUS_LABELS[order.status] || order.status}</span>
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{items.length} {items.length === 1 ? 'item' : 'itens'}</p>
                      <p className="font-black text-lg text-primary">R$ {order.total?.toFixed(2).replace('.', ',')}</p>
                    </div>
                    {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 p-5 bg-gray-50 animate-fade-in">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Produtos</h3>
                        <div className="space-y-3">
                          {items.map((item, i) => (
                            <div key={i} className="flex gap-3 bg-white p-3 rounded-xl">
                              <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-lg shrink-0" />
                              <div>
                                <p className="font-medium text-sm text-gray-900">{item.name}</p>
                                <p className="text-xs text-gray-500">Qtd: {item.quantity} × R$ {item.price?.toFixed(2).replace('.', ',')}</p>
                                <p className="font-bold text-sm text-primary">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Entrega</h3>
                          <div className="bg-white p-3 rounded-xl text-sm text-gray-600">
                            <p>{address.street}, {address.number}</p>
                            {address.complement && <p>{address.complement}</p>}
                            <p>{address.neighborhood} - {address.city}/{address.state}</p>
                            <p>CEP: {address.cep}</p>
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Resumo</h3>
                          <div className="bg-white p-3 rounded-xl text-sm space-y-1">
                            <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>R$ {order.subtotal?.toFixed(2).replace('.', ',')}</span></div>
                            <div className="flex justify-between"><span className="text-gray-600">Frete</span>
                              <span className={order.shipping_cost === 0 ? 'text-green-600' : ''}>{order.shipping_cost === 0 ? 'Grátis' : `R$ ${order.shipping_cost?.toFixed(2).replace('.', ',')}`}</span>
                            </div>
                            <div className="flex justify-between font-bold pt-1 border-t border-gray-100">
                              <span>Total</span><span className="text-primary">R$ {order.total?.toFixed(2).replace('.', ',')}</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white p-3 rounded-xl text-sm">
                          <div className="flex justify-between mb-1"><span className="text-gray-600">Pagamento</span><span className="font-medium capitalize">{order.payment_method?.replace('_', ' ')}</span></div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status pagamento</span>
                            <span className={`font-medium ${order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>
                              {order.payment_status === 'paid' ? '✅ Pago' : '⏳ Pendente'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
