import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Check, Star, Package, Truck, Shield, ChevronLeft, ChevronRight, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCart } from '../contexts/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(r => {
        setProduct(r.data);
        setRelated(r.data.related || []);
        setSelectedSize(null);
        setSelectedColor(null);
        setQty(1);
        setImgIdx(0);
      })
      .catch(() => navigate('/produtos'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="page-container py-12">
      <div className="animate-pulse grid md:grid-cols-2 gap-12">
        <div className="aspect-square bg-gray-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-8 bg-gray-200 rounded" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-12 bg-gray-200 rounded w-1/2" />
          <div className="h-24 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const price = product.sale_price || product.price;
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPct = hasDiscount ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
  const sizes = (() => { try { return JSON.parse(product.sizes || '[]'); } catch { return []; } })();
  const colors = (() => { try { return JSON.parse(product.colors || '[]'); } catch { return []; } })();
  const images = [product.image, ...((() => { try { return JSON.parse(product.images || '[]'); } catch { return []; } })())].filter(Boolean);
  const isOutOfStock = product.stock === 0;

  function handleAddToCart() {
    if (sizes.length > 0 && !selectedSize) { toast.error('Selecione um tamanho antes de adicionar ao carrinho'); return; }
    addItem(product, qty, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="animate-fade-in">
      <div className="page-container py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-primary">Início</Link>
          <span>/</span>
          <Link to="/produtos" className="hover:text-primary">Produtos</Link>
          {product.category_name && (
            <>
              <span>/</span>
              <Link to={`/produtos?category=${product.category_slug}`} className="hover:text-primary">{product.category_name}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 font-medium line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-50 rounded-3xl overflow-hidden group">
              <img
                src={images[imgIdx] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-primary text-white font-bold text-sm px-3 py-1.5 rounded-xl shadow">
                  -{discountPct}%
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={() => setImgIdx((imgIdx + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${imgIdx === i ? 'border-primary' : 'border-gray-200 hover:border-gray-400'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                {product.category_name && (
                  <Link to={`/produtos?category=${product.category_slug}`} className="text-primary font-semibold text-sm uppercase tracking-wider hover:underline">
                    {product.category_name}
                  </Link>
                )}
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1 leading-tight">{product.name}</h1>
              </div>
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0">
                <Share2 size={20} />
              </button>
            </div>

            {product.brand && <p className="text-gray-500 text-sm mb-3">Marca: <strong>{product.brand}</strong></p>}
            {product.code && <p className="text-gray-400 text-xs mb-3">Cód: {product.code}</p>}

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map(s => <Star key={s} size={16} className={s <= 4 ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />)}
              </div>
              <span className="text-sm font-semibold text-gray-700">4.0</span>
              <span className="text-sm text-gray-400">(128 avaliações)</span>
            </div>

            {/* Price */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-5">
              {hasDiscount && (
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-gray-400 line-through">R$ {product.price.toFixed(2).replace('.', ',')}</p>
                  <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded">ECONOMIZE {discountPct}%</span>
                </div>
              )}
              <p className="text-4xl font-black text-gray-900">R$ {price.toFixed(2).replace('.', ',')}</p>
              <p className="text-gray-500 text-sm mt-1">
                Em até <strong>10x de R$ {(price / 10).toFixed(2).replace('.', ',')}</strong> sem juros
              </p>
              <p className="text-green-600 text-sm font-medium mt-1">
                🟢 No Pix: R$ {(price * 0.95).toFixed(2).replace('.', ',')} (5% de desconto)
              </p>
            </div>

            {/* Sizes */}
            {sizes.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-gray-900 text-sm">Tamanho{selectedSize && `: ${selectedSize}`}</p>
                  <button className="text-primary text-xs hover:underline">Guia de tamanhos</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(selectedSize === s ? null : s)}
                      className={`px-4 py-2 rounded-lg border-2 font-semibold text-sm transition-all ${
                        selectedSize === s ? 'border-primary bg-primary text-white' : 'border-gray-200 text-gray-700 hover:border-gray-400'
                      }`}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {colors.length > 0 && (
              <div className="mb-5">
                <p className="font-semibold text-gray-900 text-sm mb-2">Cor{selectedColor && `: ${selectedColor}`}</p>
                <div className="flex flex-wrap gap-2">
                  {colors.map(c => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(selectedColor === c ? null : c)}
                      className={`px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all ${
                        selectedColor === c ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 text-gray-700 hover:border-gray-400'
                      }`}
                    >{c}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-5">
              <p className="font-semibold text-gray-900 text-sm">Quantidade</p>
              <div className="flex items-center gap-0 border-2 border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2.5 text-gray-600 hover:bg-gray-100 font-bold transition-colors">-</button>
                <span className="px-4 py-2.5 font-bold min-w-[2.5rem] text-center">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} disabled={qty >= product.stock} className="px-4 py-2.5 text-gray-600 hover:bg-gray-100 font-bold transition-colors disabled:opacity-40">+</button>
              </div>
              <span className={`text-sm ${product.stock <= 5 ? 'text-orange-500 font-medium' : 'text-gray-500'}`}>
                {isOutOfStock ? '❌ Sem estoque' : product.stock <= 5 ? `⚠️ Apenas ${product.stock} em estoque` : `✅ ${product.stock} disponíveis`}
              </span>
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 btn-primary flex items-center justify-center gap-2 text-base py-4 ${added ? 'bg-green-500 hover:bg-green-500' : ''}`}
              >
                {added ? <><Check size={20} /> Adicionado!</> : <><ShoppingCart size={20} /> Adicionar ao Carrinho</>}
              </button>
              <Link to="/checkout" onClick={() => { if (!added) handleAddToCart(); }} className="flex-1 btn-secondary flex items-center justify-center gap-2 text-base py-4">
                Comprar Agora
              </Link>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Truck size={18} />, text: 'Frete grátis acima de R$199' },
                { icon: <Shield size={18} />, text: 'Compra 100% segura' },
                { icon: <Package size={18} />, text: '30 dias para trocar' },
              ].map((g, i) => (
                <div key={i} className="text-center p-3 bg-gray-50 rounded-xl">
                  <div className="text-primary flex justify-center mb-1">{g.icon}</div>
                  <p className="text-xs text-gray-600 leading-tight">{g.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">Descrição do Produto</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">Informações</h2>
            <div className="space-y-3">
              {product.code && (
                <div className="flex justify-between text-sm"><span className="text-gray-500">Código</span><span className="font-medium">{product.code}</span></div>
              )}
              {product.brand && (
                <div className="flex justify-between text-sm"><span className="text-gray-500">Marca</span><span className="font-medium">{product.brand}</span></div>
              )}
              {product.category_name && (
                <div className="flex justify-between text-sm"><span className="text-gray-500">Categoria</span><span className="font-medium">{product.category_name}</span></div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Disponibilidade</span>
                <span className={`font-medium ${isOutOfStock ? 'text-red-500' : 'text-green-600'}`}>
                  {isOutOfStock ? 'Esgotado' : 'Em estoque'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Produtos Relacionados</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
