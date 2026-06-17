import { useState } from 'react';
import { User, Phone, Mail, Save, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', cpf: user?.cpf || '', birth_date: user?.birth_date || '' });
  const [pwdForm, setPwdForm] = useState({ current: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  function setField(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function saveProfile(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/users/${user.id}`, form);
      await refreshUser();
      toast.success('Perfil atualizado com sucesso!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pwdForm.password !== pwdForm.confirm) { toast.error('Senhas não coincidem'); return; }
    if (pwdForm.password.length < 6) { toast.error('Senha deve ter pelo menos 6 caracteres'); return; }
    setPwdLoading(true);
    try {
      await api.put(`/users/${user.id}`, { name: form.name, password: pwdForm.password });
      setPwdForm({ current: '', password: '', confirm: '' });
      toast.success('Senha alterada com sucesso!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao alterar senha');
    } finally {
      setPwdLoading(false);
    }
  }

  return (
    <div className="page-container py-10 max-w-3xl animate-fade-in">
      <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
        <User size={28} className="text-primary" /> Meu Perfil
      </h1>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-black">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
          <p className="text-gray-500 flex items-center gap-1.5"><Mail size={14} /> {user?.email}</p>
          <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
            {user?.role === 'admin' ? '👑 Administrador' : '👤 Cliente'}
          </span>
        </div>
      </div>

      {/* Personal data */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
          <User size={18} className="text-primary" /> Dados Pessoais
        </h2>
        <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome completo *</label>
            <input value={form.name} onChange={e => setField('name', e.target.value)} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">E-mail</label>
            <input value={user?.email} disabled className="input-field bg-gray-50 text-gray-500 cursor-not-allowed" />
            <p className="text-xs text-gray-400 mt-1">O e-mail não pode ser alterado</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Telefone / WhatsApp</label>
            <input value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="(11) 99999-0000" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">CPF</label>
            <input value={form.cpf} onChange={e => setField('cpf', e.target.value)} placeholder="000.000.000-00" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Data de Nascimento</label>
            <input type="date" value={form.birth_date} onChange={e => setField('birth_date', e.target.value)} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 px-8">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>

      {/* Password */}
      <div className="card p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
          <Lock size={18} className="text-primary" /> Alterar Senha
        </h2>
        <form onSubmit={changePassword} className="space-y-4 max-w-sm">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nova Senha *</label>
            <input type="password" value={pwdForm.password} onChange={e => setPwdForm(f => ({ ...f, password: e.target.value }))}
              placeholder="Mínimo 6 caracteres" required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirmar Nova Senha *</label>
            <input type="password" value={pwdForm.confirm} onChange={e => setPwdForm(f => ({ ...f, confirm: e.target.value }))}
              placeholder="Repita a senha" required className="input-field" />
          </div>
          <button type="submit" disabled={pwdLoading} className="btn-outline flex items-center gap-2">
            {pwdLoading ? <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> : <Lock size={16} />}
            Alterar Senha
          </button>
        </form>
      </div>
    </div>
  );
}
