// frontend/src/pages/FatturePage.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmt, today } from '../lib/format';
import Modal from '../components/Modal';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const EMPTY = { corsoId:'', numero:'', data: today(), importo:'', stato:'in_attesa', note:'' };

function statusClass(s) {
  return s==='pagata' ? 'badge-paid' : s==='parziale' ? 'badge-partial' : 'badge-pending';
}

export default function FatturePage() {
  const qc = useQueryClient();
  const { data: fatture = [], isLoading: lf } = useQuery({ queryKey: ['fatture'], queryFn: api.fatture.list });
  const { data: corsi   = [] }                = useQuery({ queryKey: ['corsi'],   queryFn: api.corsi.list });
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState(EMPTY);
  const [err, setErr]     = useState('');

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['fatture'] });
    qc.invalidateQueries({ queryKey: ['corsi'] });
  };

  const create = useMutation({ mutationFn: api.fatture.create, onSuccess: () => { invalidate(); setModal(null); } });
  const update = useMutation({ mutationFn: ({ id, data }) => api.fatture.update(id, data), onSuccess: () => { invalidate(); setModal(null); } });
  const remove = useMutation({ mutationFn: api.fatture.delete, onSuccess: () => { invalidate(); setModal(null); } });

  function openNew()   { setForm(EMPTY); setErr(''); setModal({ mode:'new' }); }
  function openEdit(f) { setForm({ corsoId:f.corsoId, numero:f.numero, data:f.data, importo:f.importo, stato:f.stato, note:f.note??'' }); setErr(''); setModal({ mode:'edit', id:f.id }); }
  function set(k,v)    { setForm(prev => ({ ...prev, [k]:v })); }

  function save() {
    if (!form.corsoId || !form.numero || !form.importo) { setErr('Commessa, numero e importo sono obbligatori.'); return; }
    const data = { ...form, corsoId:+form.corsoId, importo:+form.importo };
    if (modal.mode==='new') create.mutate(data);
    else update.mutate({ id:modal.id, data });
  }

  if (lf) return <div className="p-6 text-gray-400 text-sm">Caricamento...</div>;

  const incassato  = fatture.filter(f=>f.stato==='pagata').reduce((a,f)=>a+f.importo, 0);
  const inAttesa   = fatture.filter(f=>f.stato!=='pagata').reduce((a,f)=>a+f.importo, 0);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-100">Fatture</h1>
          <p className="text-sm text-gray-400 mt-0.5">{fatture.length} fatture registrate</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={14}/> Nuova fattura</button>
      </div>

      {/* Riepilogo */}
      <div className="grid grid-cols-3 gap-3">
        <div className="kpi-card"><div className="text-xs text-gray-400 mb-1">Incassato</div><div className="text-lg font-medium text-emerald-300">{fmt(incassato)}</div></div>
        <div className="kpi-card"><div className="text-xs text-gray-400 mb-1">In attesa</div><div className="text-lg font-medium text-amber-300">{fmt(inAttesa)}</div></div>
        <div className="kpi-card"><div className="text-xs text-gray-400 mb-1">Totale emesso</div><div className="text-lg font-medium text-gray-200">{fmt(incassato+inAttesa)}</div></div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr><th>N. Fattura</th><th>Commessa</th><th>Cliente</th><th>Data</th><th>Importo</th><th>Stato</th><th></th></tr>
          </thead>
          <tbody>
            {fatture.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-gray-500 text-sm">Nessuna fattura. Aggiungine una!</td></tr>
            )}
            {fatture.map(f => (
              <tr key={f.id}>
                <td className="font-medium">{f.numero}</td>
                <td>{f.corso?.commessa}</td>
                <td className="text-gray-400">{f.corso?.cliente}</td>
                <td className="text-gray-400">{f.data}</td>
                <td className="font-medium text-gray-200">{fmt(f.importo)}</td>
                <td><span className={statusClass(f.stato)}>{f.stato.replace('_', ' ')}</span></td>
                <td className="flex gap-1">
                  <button className="btn p-1.5" onClick={()=>openEdit(f)}><Pencil size={12}/></button>
                  <button className="btn p-1.5 hover:text-red-400" onClick={()=>remove.mutate(f.id)}><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal
          title={modal.mode==='new' ? 'Nuova fattura' : 'Modifica fattura'}
          onClose={()=>setModal(null)}
          footer={<>
            {modal.mode==='edit' && <button className="btn-danger mr-auto" onClick={()=>remove.mutate(modal.id)}><Trash2 size={13}/> Elimina</button>}
            <button className="btn" onClick={()=>setModal(null)}>Annulla</button>
            <button className="btn-primary" onClick={save} disabled={create.isPending||update.isPending}>Salva</button>
          </>}
        >
          {err && <div className="text-xs text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">{err}</div>}
          <div><label className="label">Commessa *</label>
            <select className="input" value={form.corsoId} onChange={e=>set('corsoId',e.target.value)}>
              <option value="">— Seleziona —</option>
              {corsi.map(c=><option key={c.id} value={c.id}>{c.commessa} — {c.nome} ({c.cliente})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">N. Fattura *</label><input className="input" value={form.numero} onChange={e=>set('numero',e.target.value)} placeholder="2026-005"/></div>
            <div><label className="label">Data</label><input className="input" type="date" value={form.data} onChange={e=>set('data',e.target.value)}/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Importo € *</label><input className="input" type="number" min="0" step="0.01" value={form.importo} onChange={e=>set('importo',e.target.value)}/></div>
            <div><label className="label">Stato</label>
              <select className="input" value={form.stato} onChange={e=>set('stato',e.target.value)}>
                <option value="in_attesa">In attesa</option>
                <option value="pagata">Pagata</option>
                <option value="parziale">Parziale</option>
              </select>
            </div>
          </div>
          <div><label className="label">Note</label><input className="input" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Facoltativo"/></div>
        </Modal>
      )}
    </div>
  );
}
