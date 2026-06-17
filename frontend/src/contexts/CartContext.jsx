import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sport_cart')) || []; } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sport_cart', JSON.stringify(items));
  }, [items]);

  function addItem(product, quantity = 1, selectedSize = null, selectedColor = null) {
    setItems(prev => {
      const key = `${product.id}-${selectedSize}-${selectedColor}`;
      const existing = prev.find(i => `${i.product_id}-${i.selectedSize}-${i.selectedColor}` === key);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock) {
          toast.error('Quantidade indisponível em estoque');
          return prev;
        }
        return prev.map(i => `${i.product_id}-${i.selectedSize}-${i.selectedColor}` === key ? { ...i, quantity: newQty } : i);
      }
      if (quantity > product.stock) {
        toast.error('Quantidade indisponível em estoque');
        return prev;
      }
      return [...prev, {
        product_id: product.id, name: product.name, price: product.sale_price || product.price,
        image: product.image, stock: product.stock, quantity, selectedSize, selectedColor,
      }];
    });
    toast.success('Produto adicionado ao carrinho!');
    setIsOpen(true);
  }

  function removeItem(product_id, selectedSize, selectedColor) {
    setItems(prev => prev.filter(i => !(i.product_id === product_id && i.selectedSize === selectedSize && i.selectedColor === selectedColor)));
  }

  function updateQuantity(product_id, selectedSize, selectedColor, quantity) {
    if (quantity < 1) { removeItem(product_id, selectedSize, selectedColor); return; }
    setItems(prev => prev.map(i =>
      i.product_id === product_id && i.selectedSize === selectedSize && i.selectedColor === selectedColor
        ? { ...i, quantity: Math.min(quantity, i.stock) } : i
    ));
  }

  function clearCart() { setItems([]); }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, isOpen, setIsOpen, addItem, removeItem, updateQuantity, clearCart, subtotal, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
