import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Bem-vindo, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 animate-fade-in">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white font-black text-2xl">S</div>
            <div>
              <span className="font-black text-2xl text-primary">SPORT</span>
              <span className="font-black text-2xl text-navy"> STORE</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-gray-900">Entrar na sua conta</h1>
          <p className="text-gray-500 mt-1">Acesse sua conta para continuar comprando</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">E-mail</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com" required autoFocus
                className="input-field"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Senha</label>
                <a href="#" className="text-xs text-primary hover:underline">Esqueceu a senha?</a>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="input-field pr-12"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-base">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogIn size={18} /> Entrar</>}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center"><span className="bg-white px-4 text-xs text-gray-500">ou continue com</span></div>
          </div>

          {/* Demo accounts */}
          <div className="space-y-2">
            <p className="text-xs text-gray-500 text-center font-medium mb-3">Contas de demonstração:</p>
            <button
              onClick={() => { setEmail('admin@sportstore.com.br'); setPassword('admin123'); }}
              className="w-full p-3 bg-navy/5 hover:bg-navy/10 border border-navy/20 rounded-xl text-sm transition-colors text-left"
            >
              <strong className="text-navy">Admin:</strong>
              <span className="text-gray-600"> admin@sportstore.com.br / admin123</span>
            </button>
            <button
              onClick={() => { setEmail('joao@email.com'); setPassword('123456'); }}
              className="w-full p-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-sm transition-colors text-left"
            >
              <strong className="text-gray-700">Cliente:</strong>
              <span className="text-gray-600"> joao@email.com / 123456</span>
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Não tem uma conta?{' '}
          <Link to="/cadastro" className="text-primary font-semibold hover:underline">Cadastre-se grátis</Link>
        </p>
      </div>
    </div>
  );
}
