import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Save, ToggleRight, ToggleLeft } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const EMPTY = { name: '', slug: '', description: '', image: '', icon: '', active: true, order_index: 0 };

function toSlug(str) { return str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/categories/all');
      setCategories(data);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(EMPTY); setModal(true); }
  function openEdit(c) { setEditing(c); setForm({ ...c, active: !!c.active }); setModal(true); }
  function setField(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function handleNameChange(name) {
    setForm(f => ({ ...f, name, slug: f.slug || toSlug(name) }));
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, form);
        toast.success('Categoria atualizada!');
      } else {
        await api.post('/categories', form);
        toast.success('Categoria criada!');
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar');
    } finally { setSaving(false); }
  }

  async function deleteCategory(id) {
    if (!window.confirm('Excluir esta categoria?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Categoria removida!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao excluir');
    }
  }

  async function toggleActive(c) {
    try {
      await api.put(`/categories/${c.id}`, { ...c, active: !c.active });
      load();
    } catch { toast.error('Erro ao alterar status'); }
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Categorias</h1>
          <p className="text-gray-500 text-sm">{categories.length} categorias</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Nova Categoria
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(6)].map((_, i) => <div key={i} className="card p-4 h-32 animate-pulse bg-gray-100" />)
        ) : categories.map(cat => (
          <div key={cat.id} className={`card p-4 flex items-start gap-4 ${!cat.active ? 'opacity-60' : ''}`}>
            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-gray-100">
              {cat.image
                ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-2xl">{cat.icon || '📦'}</div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    {cat.icon && <span>{cat.icon}</span>} {cat.name}
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">{cat.slug}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{cat.product_count} produtos</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => toggleActive(cat)} title={cat.active ? 'Desativar' : 'Ativar'}>
                    {cat.active
                      ? <ToggleRight size={24} className="text-green-500" />
                      : <ToggleLeft size={24} className="text-gray-300" />
                    }
                  </button>
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => deleteCategory(cat.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              {cat.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{cat.description}</p>}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-bold text-lg">{editing ? 'Editar Categoria' : 'Nova Categoria'}</h2>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={save} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nome *</label>
                <input value={form.name} onChange={e => handleNameChange(e.target.value)} required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Slug *</label>
                <input value={form.slug} onChange={e => setField('slug', e.target.value)} required className="input-field font-mono text-sm" />
                <p className="text-xs text-gray-400 mt-1">Identificador único usado na URL</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Emoji / Ícone</label>
                  <input value={form.icon} onChange={e => setField('icon', e.target.value)} placeholder="💪" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Ordem</label>
                  <input type="number" value={form.order_index} onChange={e => setField('order_index', e.target.value)} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">URL da Imagem</label>
                <input value={form.image} onChange={e => setField('image', e.target.value)} placeholder="https://..." className="input-field" />
                {form.image && <img src={form.image} alt="" className="mt-2 w-20 h-14 object-cover rounded-lg" onError={e => e.target.style.display='none'} />}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label>
                <textarea value={form.description} onChange={e => setField('description', e.target.value)} rows={2} className="input-field resize-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={e => setField('active', e.target.checked)} className="accent-primary w-4 h-4" />
                <span className="text-sm font-medium text-gray-700">Categoria ativa</span>
              </label>
              <div className="flex gap-3 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost px-6">Cancelar</button>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
                  {editing ? 'Salvar' : 'Criar Categoria'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
