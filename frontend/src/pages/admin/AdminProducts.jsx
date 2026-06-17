import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, ToggleLeft, ToggleRight, X, Save } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const EMPTY = { code: '', name: '', description: '', category_id: '', price: '', sale_price: '', stock: '', brand: '', image: '', sizes: '', colors: '', status: 'active', featured: false, best_seller: false };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/products', { params: { status: 'all', limit: 100 } }),
        api.get('/categories/all')
      ]);
      setProducts(pRes.data.products);
      setCategories(cRes.data);
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setModal(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      ...p,
      sizes: JSON.parse(p.sizes || '[]').join(', '),
      colors: JSON.parse(p.colors || '[]').join(', '),
      featured: !!p.featured,
      best_seller: !!p.best_seller,
      sale_price: p.sale_price || '',
    });
    setModal(true);
  }

  function setField(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...form,
        price: Number(form.price),
        sale_price: form.sale_price ? Number(form.sale_price) : null,
        stock: Number(form.stock),
        sizes: form.sizes ? form.sizes.split(',').map(s => s.trim()).filter(Boolean) : [],
        colors: form.colors ? form.colors.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      if (editing) {
        await api.put(`/products/${editing.id}`, data);
        toast.success('Produto atualizado!');
      } else {
        await api.post('/products', data);
        toast.success('Produto criado!');
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar produto');
    } finally { setSaving(false); }
  }

  async function toggleStatus(p) {
    try {
      await api.put(`/products/${p.id}`, { ...p, status: p.status === 'active' ? 'inactive' : 'active', sizes: JSON.parse(p.sizes || '[]'), colors: JSON.parse(p.colors || '[]') });
      load();
    } catch { toast.error('Erro ao alterar status'); }
  }

  async function deleteProduct(id) {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) return;
    setDeleting(id);
    try {
      await api.delete(`/products/${id}`);
      toast.success('Produto excluído!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao excluir');
    } finally { setDeleting(null); }
  }

  const filtered = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.code?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Produtos</h1>
          <p className="text-gray-500 text-sm">{products.length} produtos cadastrados</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar produto ou código..." className="input-field pl-10" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Produto</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Categoria</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Preço</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Estoque</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan="6" className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6" className="px-4 py-12 text-center text-gray-400">Nenhum produto encontrado</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{p.category_name || '-'}</td>
                  <td className="px-4 py-3">
                    <div>
                      {p.sale_price ? (
                        <>
                          <p className="font-bold text-primary text-sm">R$ {p.sale_price.toFixed(2).replace('.', ',')}</p>
                          <p className="text-xs text-gray-400 line-through">R$ {p.price.toFixed(2).replace('.', ',')}</p>
                        </>
                      ) : (
                        <p className="font-bold text-sm">R$ {p.price.toFixed(2).replace('.', ',')}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`font-semibold ${p.stock === 0 ? 'text-red-500' : p.stock <= 5 ? 'text-orange-500' : 'text-green-600'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(p)} title={p.status === 'active' ? 'Desativar' : 'Ativar'}>
                      {p.status === 'active'
                        ? <ToggleRight size={28} className="text-green-500" />
                        : <ToggleLeft size={28} className="text-gray-300" />
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => deleteProduct(p.id)} disabled={deleting === p.id} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-2xl my-4 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h2 className="font-bold text-lg">{editing ? 'Editar Produto' : 'Novo Produto'}</h2>
                <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
              </div>
              <form onSubmit={save} className="p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Nome *</label>
                    <input value={form.name} onChange={e => setField('name', e.target.value)} required className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Código</label>
                    <input value={form.code} onChange={e => setField('code', e.target.value)} placeholder="SKU001" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Categoria</label>
                    <select value={form.category_id} onChange={e => setField('category_id', e.target.value)} className="input-field">
                      <option value="">Selecione...</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Preço *</label>
                    <input type="number" step="0.01" value={form.price} onChange={e => setField('price', e.target.value)} required placeholder="0,00" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Preço Promocional</label>
                    <input type="number" step="0.01" value={form.sale_price} onChange={e => setField('sale_price', e.target.value)} placeholder="0,00" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Estoque</label>
                    <input type="number" value={form.stock} onChange={e => setField('stock', e.target.value)} placeholder="0" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Marca</label>
                    <input value={form.brand} onChange={e => setField('brand', e.target.value)} placeholder="Marca" className="input-field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">URL da Imagem</label>
                    <input value={form.image} onChange={e => setField('image', e.target.value)} placeholder="https://..." className="input-field" />
                    {form.image && <img src={form.image} alt="" className="mt-2 w-20 h-20 object-cover rounded-lg" onError={e => e.target.style.display='none'} />}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tamanhos (separados por vírgula)</label>
                    <input value={form.sizes} onChange={e => setField('sizes', e.target.value)} placeholder="P, M, G, GG" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Cores (separadas por vírgula)</label>
                    <input value={form.colors} onChange={e => setField('colors', e.target.value)} placeholder="Preto, Branco, Azul" className="input-field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label>
                    <textarea value={form.description} onChange={e => setField('description', e.target.value)} rows={3} className="input-field resize-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                    <select value={form.status} onChange={e => setField('status', e.target.value)} className="input-field">
                      <option value="active">Ativo</option>
                      <option value="inactive">Inativo</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.featured} onChange={e => setField('featured', e.target.checked)} className="accent-primary w-4 h-4" />
                      <span className="text-sm font-medium text-gray-700">Destaque</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.best_seller} onChange={e => setField('best_seller', e.target.checked)} className="accent-primary w-4 h-4" />
                      <span className="text-sm font-medium text-gray-700">Mais Vendido</span>
                    </label>
                  </div>
                </div>
                <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setModal(false)} className="btn-ghost px-6">Cancelar</button>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                    {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
                    {editing ? 'Salvar Alterações' : 'Criar Produto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
