import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const price = product.sale_price || product.price;
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPct = hasDiscount ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
  const isOutOfStock = product.stock === 0;

  return (
    <div className="product-card card group relative flex flex-col">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {hasDiscount && (
          <span className="badge bg-primary text-white font-bold text-xs px-2 py-1 rounded-lg shadow-sm">
            -{discountPct}%
          </span>
        )}
        {product.best_seller && (
          <span className="badge bg-amber-400 text-amber-900 font-bold text-xs px-2 py-1 rounded-lg shadow-sm">
            ⭐ Mais Vendido
          </span>
        )}
        {isOutOfStock && (
          <span className="badge bg-gray-500 text-white text-xs px-2 py-1 rounded-lg">
            Esgotado
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur rounded-full text-gray-400 hover:text-red-500 hover:bg-white transition-all opacity-0 group-hover:opacity-100 shadow-sm">
        <Heart size={16} />
      </button>

      {/* Image */}
      <Link to={`/produtos/${product.id}`} className="block overflow-hidden bg-gray-50 rounded-t-2xl aspect-square">
        <img
          src={product.image}
          alt={product.name}
          className={`product-image w-full h-full object-cover ${isOutOfStock ? 'opacity-60' : ''}`}
          loading="lazy"
        />
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        {product.category_name && (
          <Link to={`/produtos?category=${product.category_slug}`} className="text-xs font-medium text-primary/70 hover:text-primary uppercase tracking-wide mb-1 transition-colors">
            {product.category_name}
          </Link>
        )}
        <Link to={`/produtos/${product.id}`} className="font-semibold text-gray-900 hover:text-primary transition-colors line-clamp-2 leading-snug flex-1">
          {product.name}
        </Link>
        {product.brand && (
          <p className="text-xs text-gray-400 mt-1">{product.brand}</p>
        )}

        {/* Rating placeholder */}
        <div className="flex items-center gap-1 mt-2">
          {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= 4 ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />)}
          <span className="text-xs text-gray-400 ml-1">(4.0)</span>
        </div>

        {/* Price */}
        <div className="mt-3 mb-3">
          {hasDiscount && (
            <p className="text-xs text-gray-400 line-through">R$ {product.price.toFixed(2).replace('.', ',')}</p>
          )}
          <p className={`text-xl font-black ${hasDiscount ? 'text-primary' : 'text-gray-900'}`}>
            R$ {price.toFixed(2).replace('.', ',')}
          </p>
          <p className="text-xs text-gray-500">em até 10x de R$ {(price / 10).toFixed(2).replace('.', ',')} sem juros</p>
        </div>

        {/* Add to cart */}
        <button
          onClick={() => !isOutOfStock && addItem(product)}
          disabled={isOutOfStock}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-primary/10 text-primary hover:bg-primary hover:text-white active:scale-95'
          }`}
        >
          <ShoppingCart size={16} />
          {isOutOfStock ? 'Esgotado' : 'Adicionar ao Carrinho'}
        </button>
      </div>
    </div>
  );
}
