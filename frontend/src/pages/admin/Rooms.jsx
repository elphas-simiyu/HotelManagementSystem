import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PageHeader, DataTable } from '../../components/admin/AdminUI';
import Modal from '../../components/common/Modal';
import Field from '../../components/common/Field';
import ImageUploader from '../../components/common/ImageUploader';
import StatusBadge from '../../components/common/StatusBadge';
import Img from '../../components/common/Img';
import { Spinner } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import * as rooms from '../../services/roomService';
import { errorMessage } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';

const blank = { name: '', roomNumber: '', typeId: '', description: '', pricePerNight: '', maxOccupancy: 2, bedConfiguration: '', amenities: '', status: 'AVAILABLE', featured: false, images: [] };

function RoomForm({ room, types, onClose, onSaved }) {
  const [f, setF] = useState(room ? { ...room, amenities: (room.amenities || []).join(', '), pricePerNight: room.pricePerNight } : { ...blank, typeId: types[0]?.id || '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { name: f.name, roomNumber: f.roomNumber, typeId: f.typeId, description: f.description, pricePerNight: f.pricePerNight, maxOccupancy: Number(f.maxOccupancy), bedConfiguration: f.bedConfiguration, status: f.status, featured: f.featured, images: f.images, amenities: f.amenities.split(',').map((s) => s.trim()).filter(Boolean) };
    try { room ? await rooms.updateRoom(room.id, body) : await rooms.createRoom(body); toast.success(room ? 'Room updated' : 'Room created'); onSaved(); }
    catch (err) { toast.error(errorMessage(err)); setBusy(false); }
  };

  return (
    <Modal title={room ? `Edit ${room.name}` : 'Add room'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Room name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
        <Field label="Room number"><input className="input" value={f.roomNumber} onChange={set('roomNumber')} required /></Field>
        <Field label="Room type"><select className="input" value={f.typeId} onChange={set('typeId')} required><option value="" disabled>Select…</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        <Field label="Price per night"><input type="number" step="0.01" min="0" className="input" value={f.pricePerNight} onChange={set('pricePerNight')} required /></Field>
        <Field label="Max occupancy"><input type="number" min="1" max="20" className="input" value={f.maxOccupancy} onChange={set('maxOccupancy')} required /></Field>
        <Field label="Bed configuration"><input className="input" value={f.bedConfiguration || ''} onChange={set('bedConfiguration')} placeholder="1 King bed" /></Field>
        <Field label="Status" hint="Maintenance and Unavailable rooms cannot be booked."><select className="input" value={f.status} onChange={set('status')}><option value="AVAILABLE">Available</option><option value="MAINTENANCE">Maintenance</option><option value="UNAVAILABLE">Unavailable</option></select></Field>
        <label className="flex items-center gap-2 pt-7 text-sm font-semibold"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Show on home page</label>
        <div className="sm:col-span-2"><Field label="Amenities" hint="Separate with commas."><input className="input" value={f.amenities} onChange={set('amenities')} placeholder="WiFi, Air conditioning, Mini bar" /></Field></div>
        <div className="sm:col-span-2"><Field label="Description"><textarea className="input" rows="3" value={f.description || ''} onChange={set('description')} /></Field></div>
        <div className="sm:col-span-2"><p className="label">Photos</p><ImageUploader value={f.images} onChange={(images) => setF((s) => ({ ...s, images }))} folder="rooms" max={6} /></div>
        <div className="flex justify-end gap-3 sm:col-span-2"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Save room</button></div>
      </form>
    </Modal>
  );
}

function RoomTypes({ types, reload }) {
  const [name, setName] = useState('');
  const add = async (e) => { e.preventDefault(); try { await rooms.createRoomType({ name }); setName(''); reload(); } catch (err) { toast.error(errorMessage(err)); } };
  const del = async (t) => { try { await rooms.deleteRoomType(t.id); reload(); } catch (err) { toast.error(errorMessage(err)); } };
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-bold text-slate-900">Room types</h2>
      <div className="flex flex-wrap items-center gap-2">
        {types.map((t) => <span key={t.id} className="flex items-center gap-1 rounded-full bg-slate-100 py-1 pl-3 pr-1 text-sm">{t.name}<button aria-label={`Delete ${t.name}`} className="rounded-full p-1 text-red-700 hover:bg-red-100" onClick={() => del(t)}><Trash2 className="h-3.5 w-3.5" /></button></span>)}
        <form onSubmit={add} className="flex gap-2"><input className="input !w-44 !py-1.5" placeholder="New type" value={name} onChange={(e) => setName(e.target.value)} required /><button className="btn btn-outline btn-sm">Add</button></form>
      </div>
    </div>
  );
}

export default function AdminRooms() {
  const { money } = useConfig();
  const { data, loading, reload } = useFetch(() => rooms.getRooms({ includeAll: true, limit: 100 }));
  const { data: types, reload: reloadTypes } = useFetch(rooms.getRoomTypes);
  const [editing, setEditing] = useState(null); // null | 'new' | room

  const del = async (r) => {
    if (!window.confirm(`Delete ${r.name}? This cannot be undone.`)) return;
    try { await rooms.deleteRoom(r.id); toast.success('Room deleted'); reload(); } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader title="Rooms" subtitle="Manage rooms, prices, photos and availability" action={<button className="btn btn-primary" disabled={!types?.length} onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add room</button>} />
      {types && <RoomTypes types={types} reload={reloadTypes} />}
      <DataTable loading={loading} rows={data} empty="No rooms yet. Add your first room." columns={[
        { header: 'Room', render: (r) => <div className="flex items-center gap-3"><Img src={r.images?.[0]?.url} className="h-12 w-16 rounded object-cover" /><div><p className="font-semibold text-slate-900">{r.name}</p><p className="text-xs text-slate-500">No. {r.roomNumber}</p></div></div> },
        { header: 'Type', render: (r) => r.type?.name }, { header: 'Price / night', render: (r) => money(r.pricePerNight) }, { header: 'Sleeps', key: 'maxOccupancy' },
        { header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { header: '', className: 'text-right', render: (r) => <div className="flex justify-end gap-1"><button className="rounded p-2 hover:bg-slate-100" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /></button><button className="rounded p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${r.name}`} onClick={() => del(r)}><Trash2 className="h-4 w-4" /></button></div> },
      ]} />
      {editing && types && <RoomForm room={editing === 'new' ? null : editing} types={types} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
