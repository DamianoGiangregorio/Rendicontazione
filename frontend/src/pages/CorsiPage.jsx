// frontend/src/pages/CorsiPage.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmt, fmtH } from '../lib/format';
import Modal from '../components/Modal';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const EMPTY = { commessa:'', cliente:'', nome:'', oreTot:'', oreSv:'0', tariffa:'', fatturato:'0', stato:'aperto', note:'' };

export default function CorsiPage() {
  const qc = useQueryClient();
  const { data: corsi = [], isLoading } = useQuery({ queryKey: ['corsi'], queryFn: api.corsi.list });
  const [modal, setModal] = useState(null); // null | { mode:'new'|'edit', data }
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState('');

  const invalidate = () => qc.invalidateQueries({ queryKey: ['corsi'] });

  const create = useMutation({ mutationFn: api.corsi.create, onSuccess: () => { invalidate(); setModal(null); } });
  const update = useMutation({ mutationFn: ({ id, data }) => api.corsi.update(id, data), onSuccess: () => { invalidate(); setModal(null); } });
  const remove = useMutation({ mutationFn: api.corsi.delete, onSuccess: () => { invalidate(); setModal(null); } });

  function openNew()      { setForm(EMPTY); setErr(''); setModal({ mode:'new' }); }
  function openEdit(c)    { setForm({ commessa:c.commessa, cliente:c.cliente, nome:c.nome, oreTot:c.oreTot, oreSv:c.oreSv, tariffa:c.tariffa, fatturato:c.fatturato, stato:c.stato, note:c.note??'' }); setErr(''); setModal({ mode:'edit', id:c.id }); }
  function set(k,v)       { setForm(f => ({ ...f, [k]:v })); }

  function save() {
    if (!form.commessa || !form.nome || !form.oreTot || !form.tariffa) { setErr('Commessa, corso, ore e tariffa sono obbligatori.'); return; }
    const data = { ...form, oreTot:+form.oreTot, oreSv:+form.oreSv, tariffa:+form.tariffa, fatturato:+form.fatturato };
    if (modal.mode === 'new') create.mutate(data);
    else update.mutate({ id: modal.id, data });
  }

  if (isLoading) return <div className="p-6 text-gray-400 text-sm">Caricamento...</div>;

  const totaleGenerale = corsi.reduce((a,c) => a + c.oreTot*c.tariffa, 0);
  const fatturatoTot   = corsi.reduce((a,c) => a + c.fatturato, 0);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-100">Corsi / Commesse</h1>
          <p className="text-sm text-gray-400 mt-0.5">{corsi.length} commesse registrate</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={14}/> Nuovo corso</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Commessa</th><th>Cliente</th><th>Corso</th>
              <th>Ore tot</th><th>Ore sv</th><th>€/h</th>
              <th>Totale</th><th>Fatturato</th><th>Da fare</th>
              <th>Stato</th><th></th>
            </tr>
          </thead>
          <tbody>
            {corsi.length === 0 && (
              <tr><td colSpan={11} className="text-center py-8 text-gray-500 text-sm">Nessun corso. Aggiungine uno!</td></tr>
            )}
            {corsi.map(c => (
              <tr key={c.id}>
                <td className="font-medium">{c.commessa}</td>
                <td className="text-gray-400">{c.cliente}</td>
                <td>{c.nome}</td>
                <td className="text-gray-400">{fmtH(c.oreTot)}</td>
                <td>{fmtH(c.oreSv)}</td>
                <td className="text-gray-400">{fmt(c.tariffa)}</td>
                <td>{fmt(c.oreTot*c.tariffa)}</td>
                <td className="text-emerald-300 font-medium">{fmt(c.fatturato)}</td>
                <td className="text-amber-300">{fmt(c.oreTot*c.tariffa-c.fatturato)}</td>
                <td><span className={c.stato==='aperto'?'badge-open':'badge-closed'}>{c.stato}</span></td>
                <td>
                  <button className="btn p-1.5" onClick={() => openEdit(c)}><Pencil size={12}/></button>
                </td>
              </tr>
            ))}
            {corsi.length > 0 && (
              <tr className="bg-gray-800/40">
                <td colSpan={6} className="font-medium text-gray-300">Totale</td>
                <td className="font-medium">{fmt(totaleGenerale)}</td>
                <td className="font-medium text-emerald-300">{fmt(fatturatoTot)}</td>
                <td className="font-medium text-amber-300">{fmt(totaleGenerale-fatturatoTot)}</td>
                <td colSpan={2}></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal
          title={modal.mode==='new'?'Nuovo corso':'Modifica corso'}
          onClose={() => setModal(null)}
          footer={<>
            {modal.mode==='edit' && <button className="btn-danger mr-auto" onClick={()=>remove.mutate(modal.id)}><Trash2 size={13}/> Elimina</button>}
            <button className="btn" onClick={()=>setModal(null)}>Annulla</button>
            <button className="btn-primary" onClick={save} disabled={create.isPending||update.isPending}>Salva</button>
          </>}
        >
          {err && <div className="text-xs text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">{err}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Commessa *</label><input className="input" value={form.commessa} onChange={e=>set('commessa',e.target.value)} placeholder="PX-2026"/></div>
            <div><label className="label">Cliente</label><input className="input" value={form.cliente} onChange={e=>set('cliente',e.target.value)} placeholder="Ente X"/></div>
          </div>
          <div><label className="label">Nome corso *</label><input className="input" value={form.nome} onChange={e=>set('nome',e.target.value)} placeholder="Python Base"/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Ore totali *</label><input className="input" type="number" min="1" value={form.oreTot} onChange={e=>set('oreTot',e.target.value)}/></div>
            <div><label className="label">Ore svolte</label><input className="input" type="number" min="0" value={form.oreSv} onChange={e=>set('oreSv',e.target.value)}/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Tariffa €/h *</label><input className="input" type="number" min="0" value={form.tariffa} onChange={e=>set('tariffa',e.target.value)}/></div>
            <div><label className="label">Già fatturato €</label><input className="input" type="number" min="0" value={form.fatturato} onChange={e=>set('fatturato',e.target.value)}/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Stato</label>
              <select className="input" value={form.stato} onChange={e=>set('stato',e.target.value)}>
                <option value="aperto">Aperto</option>
                <option value="chiuso">Chiuso</option>
              </select>
            </div>
            <div><label className="label">Note</label><input className="input" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Facoltativo"/></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
