import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, subtotal, totalItems } = useCart();
  const freeShipping = subtotal >= 199;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 cart-overlay z-40"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white z-50 flex flex-col shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-primary" />
            <h2 className="font-bold text-lg text-gray-900">Carrinho</h2>
            {totalItems > 0 && (
              <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">{totalItems}</span>
            )}
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Free shipping bar */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
            {freeShipping ? (
              <p className="text-sm text-green-600 font-medium flex items-center gap-1">
                🎉 Você ganhou frete grátis!
              </p>
            ) : (
              <div>
                <p className="text-xs text-gray-600 mb-1.5">
                  Falta <strong className="text-primary">R$ {(199 - subtotal).toFixed(2).replace('.', ',')}</strong> para frete grátis
                </p>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-primary h-1.5 rounded-full transition-all" style={{ width: `${Math.min((subtotal / 199) * 100, 100)}%` }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBag size={36} className="text-gray-300" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-lg">Seu carrinho está vazio</p>
                <p className="text-gray-500 text-sm mt-1">Adicione produtos para continuar</p>
              </div>
              <button onClick={() => setIsOpen(false)} className="btn-primary text-sm">
                Continuar Comprando
              </button>
            </div>
          ) : (
            <div className="p-5 flex flex-col gap-4">
              {items.map((item) => (
                <div key={`${item.product_id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-3">
                  <Link to={`/produtos/${item.product_id}`} onClick={() => setIsOpen(false)} className="shrink-0">
                    <img src={item.image} alt={item.name} className="w-18 h-18 object-cover rounded-xl w-16 h-16 hover:opacity-80 transition-opacity" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/produtos/${item.product_id}`} onClick={() => setIsOpen(false)}>
                      <p className="font-medium text-gray-900 text-sm line-clamp-2 hover:text-primary transition-colors">{item.name}</p>
                    </Link>
                    {(item.selectedSize || item.selectedColor) && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.selectedSize && `Tam: ${item.selectedSize}`}
                        {item.selectedSize && item.selectedColor && ' • '}
                        {item.selectedColor && item.selectedColor}
                      </p>
                    )}
                    <p className="font-bold text-primary text-sm mt-1">
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-100 transition-colors"
                        ><Minus size={14} /></button>
                        <span className="px-2 text-sm font-semibold min-w-[1.5rem] text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-100 transition-colors"
                          disabled={item.quantity >= item.stock}
                        ><Plus size={14} /></button>
                      </div>
                      <button
                        onClick={() => removeItem(item.product_id, item.selectedSize, item.selectedColor)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      ><Trash2 size={15} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="font-bold text-xl text-gray-900">
                R$ {subtotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={() => setIsOpen(false)}
              className="btn-primary w-full text-center flex items-center justify-center gap-2 text-base"
            >
              Finalizar Compra <ArrowRight size={18} />
            </Link>
            <Link
              to="/carrinho"
              onClick={() => setIsOpen(false)}
              className="btn-ghost w-full text-center text-sm text-gray-600"
            >
              Ver Carrinho Completo
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
