import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, Youtube, CreditCard, Truck, Shield, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      {/* Trust badges */}
      <div className="border-b border-white/10">
        <div className="page-container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Truck size={28} />, title: 'Frete Grátis', desc: 'Em compras acima de R$199' },
              { icon: <Shield size={28} />, title: 'Compra Segura', desc: 'Seus dados protegidos' },
              { icon: <RefreshCw size={28} />, title: 'Troca Fácil', desc: '30 dias para trocar' },
              { icon: <CreditCard size={28} />, title: 'Parcelamento', desc: 'Em até 10x sem juros' },
            ].map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="text-primary shrink-0">{b.icon}</div>
                <div>
                  <p className="font-bold text-sm">{b.title}</p>
                  <p className="text-white/60 text-xs">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="page-container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-black text-xl">S</div>
              <div>
                <span className="font-black text-2xl text-primary">SPORT</span>
                <span className="font-black text-2xl"> STORE</span>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              Sua loja completa de artigos esportivos. Qualidade, variedade e os melhores preços para você superar seus limites.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <Instagram size={18} />, href: '#', label: 'Instagram' },
                { icon: <Facebook size={18} />, href: '#', label: 'Facebook' },
                { icon: <Youtube size={18} />, href: '#', label: 'YouTube' },
              ].map((s) => (
                <a key={s.label} href={s.href} aria-label={s.label}
                  className="w-9 h-9 bg-white/10 hover:bg-primary rounded-lg flex items-center justify-center transition-colors">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-white/40 mb-4">Categorias</h3>
            <ul className="space-y-2.5">
              {[
                ['Academia', 'academia'], ['Futebol', 'futebol'], ['Camisas de Times', 'camisas-times'],
                ['Tênis Esportivos', 'tenis'], ['Bolas', 'bolas'], ['Acessórios', 'acessorios'],
                ['Equipamentos', 'equipamentos'], ['Suplementos', 'suplementos'],
              ].map(([name, slug]) => (
                <li key={slug}>
                  <Link to={`/produtos?category=${slug}`} className="text-white/70 hover:text-white text-sm transition-colors hover:pl-1 inline-block duration-200">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-white/40 mb-4">Informações</h3>
            <ul className="space-y-2.5">
              {[
                ['Sobre Nós', '/sobre'],
                ['Política de Privacidade', '/privacidade'],
                ['Termos de Uso', '/termos'],
                ['Trocas e Devoluções', '/trocas'],
                ['Rastrear Pedido', '/pedidos'],
                ['FAQ', '/faq'],
              ].map(([name, href]) => (
                <li key={href}>
                  <Link to={href} className="text-white/70 hover:text-white text-sm transition-colors hover:pl-1 inline-block duration-200">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-white/40 mb-4">Contato</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
                <span className="text-white/70 text-sm">Av. Paulista, 1000<br />São Paulo - SP, 01310-100</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-primary shrink-0" />
                <a href="tel:+551130000000" className="text-white/70 hover:text-white text-sm transition-colors">(11) 3000-0000</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-primary shrink-0" />
                <a href="https://wa.me/5511999990000" className="text-white/70 hover:text-white text-sm transition-colors">(11) 99999-0000 (WhatsApp)</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-primary shrink-0" />
                <a href="mailto:contato@sportstore.com.br" className="text-white/70 hover:text-white text-sm transition-colors">contato@sportstore.com.br</a>
              </li>
            </ul>
            <div className="mt-5 p-3 bg-white/5 rounded-lg">
              <p className="text-xs font-medium text-white/60 mb-1">Horário de Atendimento</p>
              <p className="text-sm text-white/80">Seg - Sex: 9h às 18h</p>
              <p className="text-sm text-white/80">Sáb: 9h às 13h</p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment methods */}
      <div className="border-t border-white/10">
        <div className="page-container py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-xs text-center sm:text-left">
              © 2024 Sport Store. Todos os direitos reservados. CNPJ: 00.000.000/0001-00
            </p>
            <div className="flex items-center gap-2">
              <span className="text-white/40 text-xs mr-1">Pagamentos:</span>
              {['Visa', 'Master', 'Pix', 'Boleto', 'Amex'].map(p => (
                <span key={p} className="bg-white/10 text-white/60 text-xs px-2 py-1 rounded font-medium">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
