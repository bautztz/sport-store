import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, totalItems, clearCart } = useCart();
  const shipping = subtotal >= 199 ? 0 : 15.90;
  const total = subtotal + shipping;

  return (
    <div className="page-container py-10 animate-fade-in">
      <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
        <ShoppingBag size={30} className="text-primary" />
        Meu Carrinho
        {totalItems > 0 && <span className="text-lg font-normal text-gray-500">({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>}
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={48} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Carrinho vazio</h2>
          <p className="text-gray-500 mb-8">Você ainda não adicionou nenhum produto ao carrinho.</p>
          <Link to="/produtos" className="btn-primary">Começar a Comprar</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={`${item.product_id}-${item.selectedSize}-${item.selectedColor}`} className="card p-4 flex gap-4">
                <Link to={`/produtos/${item.product_id}`} className="shrink-0">
                  <img src={item.image} alt={item.name} className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl hover:opacity-80 transition-opacity" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/produtos/${item.product_id}`} className="font-semibold text-gray-900 hover:text-primary transition-colors">
                        {item.name}
                      </Link>
                      {(item.selectedSize || item.selectedColor) && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          {item.selectedSize && `Tamanho: ${item.selectedSize}`}
                          {item.selectedSize && item.selectedColor && ' | '}
                          {item.selectedColor && `Cor: ${item.selectedColor}`}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-0.5">Unitário: R$ {item.price.toFixed(2).replace('.', ',')}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.product_id, item.selectedSize, item.selectedColor)}
                      className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    ><Trash2 size={17} /></button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => updateQuantity(item.product_id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition-colors"><Minus size={15} /></button>
                      <span className="px-3 py-2 font-bold text-sm min-w-[2rem] text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product_id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40"><Plus size={15} /></button>
                    </div>
                    <p className="font-black text-xl text-primary">
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center pt-2">
              <button onClick={clearCart} className="text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1.5">
                <Trash2 size={15} /> Limpar carrinho
              </button>
              <Link to="/produtos" className="text-sm text-primary hover:underline font-medium">
                ← Continuar comprando
              </Link>
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h2 className="font-bold text-lg text-gray-900 mb-5">Resumo do Pedido</h2>

              {/* Coupon */}
              <div className="mb-5 p-3 bg-gray-50 rounded-xl">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="Cupom de desconto" className="input-field pl-9 py-2 text-sm" />
                  </div>
                  <button className="btn-outline py-2 px-4 text-sm">Aplicar</button>
                </div>
              </div>

              <div className="space-y-3 border-b border-gray-100 pb-4 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>
                  <span className="font-medium">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Frete</span>
                  {shipping === 0
                    ? <span className="text-green-600 font-semibold">Grátis 🎉</span>
                    : <span className="font-medium">R$ {shipping.toFixed(2).replace('.', ',')}</span>
                  }
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-gray-500 bg-amber-50 p-2 rounded-lg">
                    🚚 Faltam <strong className="text-primary">R$ {(199 - subtotal).toFixed(2).replace('.', ',')}</strong> para frete grátis!
                  </p>
                )}
              </div>

              <div className="flex justify-between items-center mb-6">
                <span className="font-bold text-gray-900 text-lg">Total</span>
                <div className="text-right">
                  <p className="font-black text-2xl text-primary">R$ {total.toFixed(2).replace('.', ',')}</p>
                  <p className="text-xs text-gray-500">ou 10x de R$ {(total / 10).toFixed(2).replace('.', ',')}</p>
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4">
                Finalizar Compra <ArrowRight size={18} />
              </Link>

              <div className="mt-4 flex items-center justify-center gap-3">
                {['Visa', 'Master', 'Pix', 'Boleto'].map(p => (
                  <span key={p} className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
