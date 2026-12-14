import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, DataTable } from '../../components/admin/AdminUI';
import Modal from '../../components/common/Modal';
import Field from '../../components/common/Field';
import ImageUploader from '../../components/common/ImageUploader';
import Img from '../../components/common/Img';
import { Spinner } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import * as food from '../../services/foodService';
import { errorMessage } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';

function ItemForm({ item, cats, onClose, onSaved }) {
  const [f, setF] = useState(item ? { ...item, image: item.imageUrl ? [{ url: item.imageUrl, publicId: item.imagePublicId }] : [] } : { name: '', description: '', price: '', categoryId: cats[0]?.id || '', isAvailable: true, image: [] });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const body = { name: f.name, description: f.description, price: f.price, categoryId: f.categoryId, isAvailable: f.isAvailable, imageUrl: f.image[0]?.url || null, imagePublicId: f.image[0]?.publicId || null };
    try { item ? await food.updateItem(item.id, body) : await food.createItem(body); toast.success('Menu item saved'); onSaved(); } catch (err) { toast.error(errorMessage(err)); setBusy(false); }
  };

  return (
    <Modal title={item ? `Edit ${item.name}` : 'Add menu item'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category"><select className="input" value={f.categoryId} onChange={set('categoryId')} required>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Price"><input type="number" step="0.01" min="0" className="input" value={f.price} onChange={set('price')} required /></Field>
        </div>
        <Field label="Description"><textarea className="input" rows="3" value={f.description || ''} onChange={set('description')} /></Field>
        <div><p className="label">Photo</p><ImageUploader value={f.image} onChange={(image) => setF((s) => ({ ...s, image }))} folder="food" max={1} /></div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={f.isAvailable} onChange={set('isAvailable')} /> Available to order</label>
        <div className="flex justify-end gap-3"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Save item</button></div>
      </form>
    </Modal>
  );
}

function Categories({ cats, reload }) {
  const [name, setName] = useState('');
  const add = async (e) => { e.preventDefault(); try { await food.createCategory({ name, sortOrder: cats.length }); setName(''); reload(); } catch (err) { toast.error(errorMessage(err)); } };
  const rename = async (c) => { const n = window.prompt('Rename category', c.name); if (n && n !== c.name) try { await food.updateCategory(c.id, { name: n }); reload(); } catch (err) { toast.error(errorMessage(err)); } };
  const del = async (c) => { if (window.confirm(`Delete category ${c.name}?`)) try { await food.deleteCategory(c.id); reload(); } catch (err) { toast.error(errorMessage(err)); } };
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-bold text-slate-900">Categories</h2>
      <div className="flex flex-wrap items-center gap-2">
        {cats.map((c) => <span key={c.id} className="flex items-center gap-0.5 rounded-full bg-slate-100 py-1 pl-3 pr-1 text-sm">{c.name}<button aria-label={`Rename ${c.name}`} className="rounded-full p-1 hover:bg-slate-200" onClick={() => rename(c)}><Pencil className="h-3.5 w-3.5" /></button><button aria-label={`Delete ${c.name}`} className="rounded-full p-1 text-red-700 hover:bg-red-100" onClick={() => del(c)}><Trash2 className="h-3.5 w-3.5" /></button></span>)}
        <form onSubmit={add} className="flex gap-2"><input className="input !w-44 !py-1.5" placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} required /><button className="btn btn-outline btn-sm">Add</button></form>
      </div>
    </div>
  );
}

export default function AdminFood() {
  const { money } = useConfig();
  const { data: cats, reload: reloadCats } = useFetch(food.getCategories);
  const { data: items, loading, reload } = useFetch(food.getFood);
  const [editing, setEditing] = useState(null);

  const toggle = async (i) => { try { await food.updateItem(i.id, { isAvailable: !i.isAvailable }); reload(true); } catch (err) { toast.error(errorMessage(err)); } };
  const del = async (i) => { if (window.confirm(`Delete ${i.name}?`)) try { await food.deleteItem(i.id); toast.success('Item deleted'); reload(); } catch (err) { toast.error(errorMessage(err)); } };

  return (
    <>
      <PageHeader title="Food menu" subtitle="Categories, dishes, prices and availability" action={<button className="btn btn-primary" disabled={!cats?.length} onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add item</button>} />
      {cats && <Categories cats={cats} reload={() => { reloadCats(); reload(true); }} />}
      <DataTable loading={loading} rows={items} empty="No menu items yet. Create a category, then add dishes." columns={[
        { header: 'Item', render: (i) => <div className="flex items-center gap-3"><Img src={i.imageUrl} className="h-12 w-12 rounded object-cover" /><div><p className="font-semibold">{i.name}</p><p className="line-clamp-1 max-w-xs text-xs text-slate-500">{i.description}</p></div></div> },
        { header: 'Category', render: (i) => i.category?.name }, { header: 'Price', render: (i) => money(i.price) },
        { header: 'Available', render: (i) => <button role="switch" aria-checked={i.isAvailable} aria-label={`${i.name} available`} onClick={() => toggle(i)} className={`h-6 w-11 rounded-full p-0.5 transition-colors ${i.isAvailable ? 'bg-emerald-600' : 'bg-slate-300'}`}><span className={`block h-5 w-5 rounded-full bg-white transition-transform ${i.isAvailable ? 'translate-x-5' : ''}`} /></button> },
        { header: '', className: 'text-right', render: (i) => <div className="flex justify-end gap-1"><button className="rounded p-2 hover:bg-slate-100" aria-label={`Edit ${i.name}`} onClick={() => setEditing(i)}><Pencil className="h-4 w-4" /></button><button className="rounded p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${i.name}`} onClick={() => del(i)}><Trash2 className="h-4 w-4" /></button></div> },
      ]} />
      {editing && cats && <ItemForm item={editing === 'new' ? null : editing} cats={cats} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
