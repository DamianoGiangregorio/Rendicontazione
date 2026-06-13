// frontend/src/pages/CalendarioPage.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { today } from '../lib/format';
import Modal from '../components/Modal';
import { Plus, Trash2, CalendarCheck } from 'lucide-react';

const MONTHS = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const DAYS   = ['Lu','Ma','Me','Gi','Ve','Sa','Do'];
const EMPTY  = { corsoId:'', titolo:'', data: today(), durata:'2', note:'' };

export default function CalendarioPage() {
  const qc = useQueryClient();
  const { data: eventi = [], isLoading } = useQuery({ queryKey: ['eventi'], queryFn: api.eventi.list });
  const { data: corsi  = [] }            = useQuery({ queryKey: ['corsi'],  queryFn: api.corsi.list });
  const [calDate, setCalDate] = useState(new Date());
  const [modal, setModal]     = useState(null);
  const [form,  setForm]      = useState(EMPTY);
  const [err,   setErr]       = useState('');

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['eventi'] });
    qc.invalidateQueries({ queryKey: ['corsi'] });
  };

  const create = useMutation({ mutationFn: api.eventi.create, onSuccess: () => { invalidate(); setModal(null); } });
  const remove = useMutation({ mutationFn: api.eventi.delete, onSuccess: invalidate });

  function openNew(data = today()) { setForm({ ...EMPTY, data }); setErr(''); setModal({ mode:'new' }); }
  function set(k,v) { setForm(p => ({ ...p, [k]:v })); }

  function save() {
    if (!form.corsoId || !form.titolo || !form.data) { setErr('Commessa, titolo e data sono obbligatori.'); return; }
    create.mutate({ ...form, corsoId:+form.corsoId, durata:+form.durata });
  }

  function calNav(dir) {
    setCalDate(d => new Date(d.getFullYear(), d.getMonth() + dir, 1));
  }

  const y = calDate.getFullYear(), m = calDate.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const offset   = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayStr = today();

  const eventMap = {};
  eventi.forEach(e => { if (!eventMap[e.data]) eventMap[e.data] = []; eventMap[e.data].push(e); });

  const upcoming = [...eventi].filter(e => e.data >= todayStr).sort((a,b) => a.data.localeCompare(b.data)).slice(0, 8);

  if (isLoading) return <div className="p-6 text-gray-400 text-sm">Caricamento...</div>;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-100">Calendario</h1>
          <p className="text-sm text-gray-400 mt-0.5">{eventi.length} sessioni registrate</p>
        </div>
        <button className="btn-primary" onClick={() => openNew()}><Plus size={14}/> Nuova sessione</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Calendar */}
        <div className="lg:col-span-3 card">
          <div className="card-header">
            <button className="btn p-1.5" onClick={() => calNav(-1)}>‹</button>
            <span className="text-sm font-medium text-gray-200">{MONTHS[m]} {y}</span>
            <button className="btn p-1.5" onClick={() => calNav(1)}>›</button>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-7 mb-1">
              {DAYS.map(d => <div key={d} className="text-center text-xs text-gray-500 py-1 font-medium">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                const evs = eventMap[dateStr] || [];
                const isToday = dateStr === todayStr;
                return (
                  <button
                    key={day}
                    onClick={() => openNew(dateStr)}
                    className={`
                      relative h-9 rounded-lg text-xs flex flex-col items-center justify-center transition-colors
                      ${isToday ? 'border border-blue-500 text-blue-300' : 'text-gray-400 hover:bg-gray-800'}
                      ${evs.length > 0 ? 'bg-blue-950/50 text-blue-200' : ''}
                    `}
                  >
                    {day}
                    {evs.length > 0 && (
                      <span className="absolute bottom-1 w-1 h-1 rounded-full bg-blue-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Upcoming events */}
        <div className="lg:col-span-2 card">
          <div className="card-header">
            <h2 className="text-sm font-medium text-gray-200">Prossime sessioni</h2>
            <span className="text-xs text-gray-500">{upcoming.length}</span>
          </div>
          <div className="divide-y divide-gray-800 max-h-80 overflow-y-auto">
            {upcoming.length === 0 && (
              <div className="p-5 text-sm text-gray-500 text-center">Nessuna sessione pianificata</div>
            )}
            {upcoming.map(e => (
              <div key={e.id} className="flex items-start gap-3 p-3 hover:bg-gray-800/30 group">
                <CalendarCheck size={14} className="text-blue-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-200 truncate">{e.titolo}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{e.data} · {e.durata}h{e.note ? ` · ${e.note}` : ''}</div>
                  <div className="text-xs text-gray-600">{e.corso?.commessa}</div>
                </div>
                <button
                  className="btn p-1 opacity-0 group-hover:opacity-100 hover:text-red-400"
                  onClick={() => remove.mutate(e.id)}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All events table */}
      <div className="card overflow-x-auto">
        <div className="card-header"><h2 className="text-sm font-medium text-gray-200">Tutte le sessioni</h2></div>
        <table className="w-full">
          <thead><tr><th>Data</th><th>Titolo</th><th>Commessa</th><th>Durata</th><th>Note</th><th>Sync</th><th></th></tr></thead>
          <tbody>
            {eventi.length === 0 && <tr><td colSpan={7} className="text-center py-6 text-gray-500 text-sm">Nessuna sessione</td></tr>}
            {[...eventi].sort((a,b)=>b.data.localeCompare(a.data)).map(e => (
              <tr key={e.id}>
                <td className="text-gray-400">{e.data}</td>
                <td>{e.titolo}</td>
                <td className="text-gray-400">{e.corso?.commessa}</td>
                <td>{e.durata}h</td>
                <td className="text-gray-500">{e.note || '—'}</td>
                <td>{e.googleEventId
                  ? <span className="badge bg-emerald-900/40 text-emerald-400 border border-emerald-800">✓ synced</span>
                  : <span className="badge bg-gray-800 text-gray-500 border border-gray-700">locale</span>}
                </td>
                <td>
                  <button className="btn p-1.5 hover:text-red-400" onClick={() => remove.mutate(e.id)}><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal
          title="Nuova sessione"
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn" onClick={() => setModal(null)}>Annulla</button>
            <button className="btn-primary" onClick={save} disabled={create.isPending}>Aggiungi</button>
          </>}
        >
          {err && <div className="text-xs text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">{err}</div>}
          <div><label className="label">Titolo *</label><input className="input" value={form.titolo} onChange={e=>set('titolo',e.target.value)} placeholder="Python Base - Lezione 4"/></div>
          <div><label className="label">Commessa *</label>
            <select className="input" value={form.corsoId} onChange={e=>set('corsoId',e.target.value)}>
              <option value="">— Seleziona —</option>
              {corsi.map(c => <option key={c.id} value={c.id}>{c.commessa} — {c.nome}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Data *</label><input className="input" type="date" value={form.data} onChange={e=>set('data',e.target.value)}/></div>
            <div><label className="label">Durata (h)</label><input className="input" type="number" min="0.5" step="0.5" value={form.durata} onChange={e=>set('durata',e.target.value)}/></div>
          </div>
          <div><label className="label">Note</label><input className="input" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Argomenti, materiali..."/></div>
        </Modal>
      )}
    </div>
  );
}
