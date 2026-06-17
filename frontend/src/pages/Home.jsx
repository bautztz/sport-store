import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Star, Zap, Trophy, Users } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const SLIDES = [
  {
    id: 1, title: 'Supere seus Limites', subtitle: 'Nova Coleção 2024', desc: 'Equipamentos e roupas esportivas de alta performance para atletas que não param.',
    cta: 'Ver Coleção', href: '/produtos', category: 'tenis',
    bg: 'from-slate-900 via-navy to-slate-800',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&h=500&fit=crop',
    badge: '🔥 Mais Vendidos'
  },
  {
    id: 2, title: 'Academia em Casa', subtitle: 'Equipamentos Premium', desc: 'Monte sua academia em casa com os melhores equipamentos. Frete grátis em compras acima de R$199.',
    cta: 'Equipamentos', href: '/produtos?category=equipamentos', category: 'equipamentos',
    bg: 'from-primary-900 via-primary to-orange-600',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&h=500&fit=crop',
    badge: '🏋️ Treino em Casa'
  },
  {
    id: 3, title: 'Camisas Oficiais', subtitle: 'Times do Brasil e do Mundo', desc: 'Vista as cores do seu time com as camisas oficiais licenciadas. Qualidade e autenticidade garantidas.',
    cta: 'Ver Camisas', href: '/produtos?category=camisas-times', category: 'camisas-times',
    bg: 'from-navy-dark via-navy to-blue-800',
    image: 'https://images.unsplash.com/photo-1556906918-186fccc95680?w=700&h=500&fit=crop',
    badge: '🏆 Oficial'
  },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const [catRes, featRes, bestRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?featured=1&limit=8'),
          api.get('/products?best_seller=1&limit=8'),
        ]);
        setCategories(catRes.data);
        setFeatured(featRes.data.products);
        setBestSellers(bestRes.data.products);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 5000);
    return () => clearInterval(timerRef.current);
  }, []);

  function goSlide(n) {
    clearInterval(timerRef.current);
    setSlide((slide + n + SLIDES.length) % SLIDES.length);
    timerRef.current = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 5000);
  }

  const s = SLIDES[slide];

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <section className={`relative bg-gradient-to-br ${s.bg} overflow-hidden`} style={{ minHeight: '520px' }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl" />
        </div>
        <div className="page-container relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8 py-16 md:py-24">
            <div className="flex-1 text-white text-center md:text-left animate-fade-in" key={slide}>
              <span className="inline-block bg-white/20 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full mb-4 uppercase tracking-wider">
                {s.badge}
              </span>
              <p className="text-primary-200 font-semibold text-lg mb-2 opacity-90">{s.subtitle}</p>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight mb-4">
                {s.title}
              </h1>
              <p className="text-white/80 text-lg max-w-md mb-8">{s.desc}</p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Link to={s.href} className="bg-primary hover:bg-primary-700 text-white font-bold px-8 py-4 rounded-xl transition-all flex items-center gap-2 active:scale-95 text-lg">
                  {s.cta} <ArrowRight size={20} />
                </Link>
                <Link to="/produtos" className="bg-white/20 backdrop-blur hover:bg-white/30 text-white font-bold px-8 py-4 rounded-xl transition-all">
                  Ver Tudo
                </Link>
              </div>
            </div>
            <div className="flex-1 max-w-sm md:max-w-md w-full animate-fade-in" key={`img-${slide}`}>
              <img
                src={s.image}
                alt={s.title}
                className="w-full h-72 md:h-96 object-cover rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>

        {/* Slide controls */}
        <button onClick={() => goSlide(-1)} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors z-20">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => goSlide(1)} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors z-20">
          <ChevronRight size={20} />
        </button>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => { clearInterval(timerRef.current); setSlide(i); }} className={`hero-dot rounded-full transition-all ${i === slide ? 'bg-white w-6 h-2.5' : 'bg-white/50 w-2.5 h-2.5'}`} />
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-primary text-white py-4">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: <Zap size={18} />, n: '+10.000', label: 'Produtos' },
              { icon: <Users size={18} />, n: '+50.000', label: 'Clientes' },
              { icon: <Star size={18} />, n: '4.9/5', label: 'Avaliação' },
              { icon: <Trophy size={18} />, n: '10 anos', label: 'de Mercado' },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-center gap-2">
                <div className="opacity-80">{s.icon}</div>
                <div className="text-left">
                  <p className="font-black text-lg leading-none">{s.n}</p>
                  <p className="text-white/70 text-xs">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-1">Explore por Categoria</p>
              <h2 className="section-title">Nossas Categorias</h2>
            </div>
            <Link to="/produtos" className="text-primary hover:text-primary-700 font-semibold flex items-center gap-1 text-sm">
              Ver todas <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/produtos?category=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <h3 className="text-white font-bold text-sm sm:text-base leading-tight">{cat.name}</h3>
                  <p className="text-white/70 text-xs mt-0.5">{cat.product_count} produtos</p>
                </div>
                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promotion Banner */}
      <section className="py-8">
        <div className="page-container">
          <div className="bg-gradient-to-r from-primary via-primary-700 to-orange-500 rounded-3xl overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-10 -top-10 w-48 h-48 bg-white rounded-full" />
              <div className="absolute -left-5 -bottom-5 w-32 h-32 bg-white rounded-full" />
            </div>
            <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-white text-center md:text-left">
                <span className="inline-block bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">OFERTA ESPECIAL</span>
                <h2 className="text-3xl md:text-4xl font-black mb-2">Até 40% OFF</h2>
                <p className="text-white/80 text-lg">em tênis esportivos selecionados</p>
                <p className="text-white/60 text-sm mt-1">Use o código: <strong className="text-white">SPORT40</strong></p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=200&fit=crop"
                  alt="Promoção"
                  className="w-48 h-32 object-cover rounded-xl shadow-lg"
                />
                <Link to="/produtos?category=tenis" className="bg-white text-primary font-bold px-8 py-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2">
                  Aproveitar Agora <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-1">Destaque</p>
              <h2 className="section-title">Produtos em Destaque</h2>
            </div>
            <Link to="/produtos?featured=1" className="text-primary hover:text-primary-700 font-semibold flex items-center gap-1 text-sm">
              Ver todos <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-2xl" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-1/2 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 bg-gray-100">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-1">⭐ Top Vendas</p>
              <h2 className="section-title">Mais Vendidos</h2>
            </div>
            <Link to="/produtos?best_seller=1" className="text-primary hover:text-primary-700 font-semibold flex items-center gap-1 text-sm">
              Ver todos <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {bestSellers.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16">
        <div className="page-container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&h=500&fit=crop"
                alt="Sobre a Sport Store"
                className="w-full h-80 md:h-96 object-cover rounded-3xl shadow-xl"
              />
              <div className="absolute -bottom-6 -right-6 bg-primary text-white p-5 rounded-2xl shadow-xl hidden md:block">
                <p className="font-black text-3xl">10+</p>
                <p className="text-white/80 text-sm">Anos de experiência</p>
              </div>
            </div>
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Quem Somos</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
                A Loja Esportiva<br />que você merece
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Somos apaixonados por esporte há mais de 10 anos. Nossa missão é oferecer os melhores produtos esportivos com qualidade, variedade e os melhores preços do mercado.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Trabalhamos com as principais marcas nacionais e internacionais para garantir que você tenha acesso ao melhor equipamento, seja para treinar em casa, na academia ou nos campos.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[['10K+', 'Produtos'], ['50K+', 'Clientes'], ['100%', 'Original']].map(([n, l]) => (
                  <div key={l} className="text-center p-3 bg-gray-50 rounded-xl">
                    <p className="font-black text-2xl text-primary">{n}</p>
                    <p className="text-gray-600 text-sm">{l}</p>
                  </div>
                ))}
              </div>
              <Link to="/produtos" className="btn-primary inline-flex items-center gap-2">
                <ShoppingBag size={18} /> Comprar Agora
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-navy">
        <div className="page-container text-center">
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Newsletter</p>
          <h2 className="text-3xl font-black text-white mb-3">Fique por dentro das novidades</h2>
          <p className="text-white/70 mb-8 max-w-md mx-auto">Receba em primeira mão nossas promoções, lançamentos e dicas esportivas exclusivas.</p>
          <form onSubmit={e => { e.preventDefault(); }} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" placeholder="Seu melhor e-mail" className="flex-1 px-5 py-3.5 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary" />
            <button type="submit" className="bg-primary hover:bg-primary-700 text-white font-bold px-8 py-3.5 rounded-xl transition-colors whitespace-nowrap">
              Inscrever-se
            </button>
          </form>
          <p className="text-white/40 text-xs mt-3">Sem spam. Cancele quando quiser.</p>
        </div>
      </section>
    </div>
  );
}
