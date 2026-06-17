import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Smartphone, FileText, Truck, Check, ChevronRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STEPS = ['Entrega', 'Pagamento', 'Confirmação'];

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  const [address, setAddress] = useState({ cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' });
  const [shipping, setShipping] = useState(null);
  const [shippingOptions, setShippingOptions] = useState([]);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [payment, setPayment] = useState('pix');

  const shippingCost = shipping ? shipping.price : 0;
  const total = subtotal + shippingCost;

  function setAddr(k, v) { setAddress(a => ({ ...a, [k]: v })); }

  async function calculateShipping(e) {
    e.preventDefault();
    setLoadingShipping(true);
    try {
      const { data } = await api.post('/shipping/calculate', { cep: address.cep, total: subtotal });
      setShippingOptions(data.options);
      setShipping(data.options[0]);
    } catch { toast.error('Erro ao calcular frete'); }
    finally { setLoadingShipping(false); }
  }

  async function placeOrder() {
    if (!address.street || !address.city) { toast.error('Preencha o endereço completo'); return; }
    if (!shipping) { toast.error('Selecione uma opção de frete'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product_id: i.product_id, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
        shipping_address: address,
        payment_method: payment,
        shipping_cost: shippingCost,
      });
      setOrder(data);
      clearCart();
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao finalizar pedido');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0 && !order) {
    return (
      <div className="page-container py-20 text-center">
        <p className="text-2xl font-bold text-gray-900 mb-4">Carrinho vazio</p>
        <Link to="/produtos" className="btn-primary">Ir às compras</Link>
      </div>
    );
  }

  return (
    <div className="page-container py-10 animate-fade-in">
      <h1 className="text-3xl font-black text-gray-900 mb-8">Finalizar Pedido</h1>

      {/* Steps */}
      <div className="flex items-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-primary' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${i < step ? 'bg-primary border-primary text-white' : i === step ? 'border-primary text-primary bg-primary/10' : 'border-gray-300 text-gray-400'}`}>
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <span className="font-semibold text-sm hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-12 sm:w-20 mx-2 transition-colors ${i < step ? 'bg-primary' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 0: Address */}
          {step === 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2"><Truck size={20} className="text-primary" /> Endereço de Entrega</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">CEP *</label>
                  <div className="flex gap-2">
                    <input value={address.cep} onChange={e => setAddr('cep', e.target.value)} placeholder="00000-000" className="input-field flex-1" />
                    <button onClick={calculateShipping} disabled={loadingShipping || !address.cep} className="btn-primary px-4 py-2 text-sm whitespace-nowrap">
                      {loadingShipping ? '...' : 'Calcular'}
                    </button>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Rua / Logradouro *</label>
                  <input value={address.street} onChange={e => setAddr('street', e.target.value)} placeholder="Nome da rua" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Número *</label>
                  <input value={address.number} onChange={e => setAddr('number', e.target.value)} placeholder="123" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Complemento</label>
                  <input value={address.complement} onChange={e => setAddr('complement', e.target.value)} placeholder="Apto, Bloco..." className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Bairro *</label>
                  <input value={address.neighborhood} onChange={e => setAddr('neighborhood', e.target.value)} placeholder="Bairro" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Cidade *</label>
                  <input value={address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Cidade" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Estado *</label>
                  <select value={address.state} onChange={e => setAddr('state', e.target.value)} className="input-field">
                    <option value="">UF</option>
                    {['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Shipping options */}
              {shippingOptions.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Opções de Frete</h3>
                  <div className="space-y-2">
                    {shippingOptions.map(opt => (
                      <label key={opt.name} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${shipping?.name === opt.name ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="flex items-center gap-3">
                          <input type="radio" name="shipping" checked={shipping?.name === opt.name} onChange={() => setShipping(opt)} className="accent-primary" />
                          <div>
                            <p className="font-semibold text-sm">{opt.name}</p>
                            <p className="text-xs text-gray-500">{opt.description} • {opt.days} dias úteis</p>
                          </div>
                        </div>
                        <span className={`font-bold text-sm ${opt.price === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                          {opt.price === 0 ? 'Grátis' : `R$ ${opt.price.toFixed(2).replace('.', ',')}`}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => { if (!address.street || !address.city) { toast.error('Preencha o endereço'); return; } setStep(1); }}
                className="btn-primary w-full mt-6 py-3.5 flex items-center justify-center gap-2"
              >
                Continuar para Pagamento <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2"><CreditCard size={20} className="text-primary" /> Forma de Pagamento</h2>
              <div className="space-y-3">
                {[
                  { id: 'pix', icon: <Smartphone size={20} />, label: 'PIX', desc: '5% de desconto! Aprovação imediata' },
                  { id: 'credit_card', icon: <CreditCard size={20} />, label: 'Cartão de Crédito', desc: 'Em até 10x sem juros' },
                  { id: 'boleto', icon: <FileText size={20} />, label: 'Boleto Bancário', desc: 'Vencimento em 3 dias úteis' },
                ].map(p => (
                  <label key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${payment === p.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="payment" value={p.id} checked={payment === p.id} onChange={() => setPayment(p.id)} className="accent-primary" />
                    <div className={`p-2 rounded-lg ${payment === p.id ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}>{p.icon}</div>
                    <div>
                      <p className="font-semibold text-gray-900">{p.label}</p>
                      <p className="text-sm text-gray-500">{p.desc}</p>
                    </div>
                    {p.id === 'pix' && <span className="ml-auto bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">-5%</span>}
                  </label>
                ))}
              </div>

              {payment === 'pix' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
                  💰 Pagando via PIX você economiza <strong>R$ {(subtotal * 0.05).toFixed(2).replace('.', ',')}</strong>!
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="btn-ghost px-6 py-3">Voltar</button>
                <button onClick={placeOrder} disabled={loading} className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2">
                  {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check size={18} /> Confirmar Pedido</>}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Confirmation */}
          {step === 2 && order && (
            <div className="card p-8 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={40} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Pedido Confirmado!</h2>
              <p className="text-gray-600 mb-2">Seu pedido foi realizado com sucesso.</p>
              <p className="text-gray-500 text-sm mb-6">
                Número do pedido: <strong className="text-primary text-base">{order.order_number}</strong>
              </p>
              <div className="bg-gray-50 rounded-xl p-4 text-left mb-6 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Total pago</span><strong>R$ {order.total?.toFixed(2).replace('.', ',')}</strong></div>
                <div className="flex justify-between"><span className="text-gray-600">Pagamento</span><strong className="capitalize">{order.payment_method?.replace('_', ' ')}</strong></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/pedidos" className="btn-primary">Ver Meus Pedidos</Link>
                <Link to="/produtos" className="btn-outline">Continuar Comprando</Link>
              </div>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="card p-6 h-fit sticky top-24">
          <h3 className="font-bold text-gray-900 mb-4">Resumo ({items.length} {items.length === 1 ? 'item' : 'itens'})</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
            {items.map(item => (
              <div key={`${item.product_id}-${item.selectedSize}`} className="flex gap-3 text-sm">
                <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-gray-500 text-xs">Qtd: {item.quantity}</p>
                </div>
                <p className="font-semibold shrink-0">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>R$ {subtotal.toFixed(2).replace('.', ',')}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Frete</span>
              <span className={shippingCost === 0 && shipping ? 'text-green-600 font-semibold' : ''}>
                {shipping ? (shippingCost === 0 ? 'Grátis' : `R$ ${shippingCost.toFixed(2).replace('.', ',')}`) : 'A calcular'}
              </span>
            </div>
            {payment === 'pix' && <div className="flex justify-between text-green-600"><span>Desconto PIX (5%)</span><span>-R$ {(subtotal * 0.05).toFixed(2).replace('.', ',')}</span></div>}
          </div>
          <div className="border-t border-gray-100 pt-4 mt-4 flex justify-between items-center">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-black text-2xl text-primary">
              R$ {(total - (payment === 'pix' ? subtotal * 0.05 : 0)).toFixed(2).replace('.', ',')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
