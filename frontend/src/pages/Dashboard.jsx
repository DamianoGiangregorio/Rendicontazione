// frontend/src/pages/Dashboard.jsx
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmt, fmtH, pct } from '../lib/format';
import { TrendingUp, Clock, Euro, AlertCircle } from 'lucide-react';

function KpiCard({ label, value, sub, color = 'blue' }) {
  const colors = {
    blue:   'text-blue-300',
    green:  'text-emerald-300',
    amber:  'text-amber-300',
    red:    'text-red-300',
  };
  return (
    <div className="kpi-card">
      <div className="text-xs text-gray-400 mb-2">{label}</div>
      <div className={`text-xl font-medium ${colors[color]}`}>{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

function ProgressBar({ pct: p, color = 'bg-blue-500' }) {
  return (
    <div className="progress-track">
      <div className={`progress-fill ${color}`} style={{ width: `${Math.min(p, 100)}%` }} />
    </div>
  );
}

export default function Dashboard() {
  const { data: corsi = [], isLoading: lc } = useQuery({ queryKey: ['corsi'],   queryFn: api.corsi.list });
  const { data: fatture = [], isLoading: lf } = useQuery({ queryKey: ['fatture'], queryFn: api.fatture.list });

  if (lc || lf) return <div className="p-6 text-gray-400 text-sm">Caricamento...</div>;

  const oreTot     = corsi.reduce((a, c) => a + c.oreTot, 0);
  const oreSv      = corsi.reduce((a, c) => a + c.oreSv, 0);
  const totale     = corsi.reduce((a, c) => a + c.oreTot * c.tariffa, 0);
  const fatturato  = corsi.reduce((a, c) => a + c.fatturato, 0);
  const daFatturare = totale - fatturato;
  const attivi     = corsi.filter(c => c.stato === 'aperto').length;

  const incassato  = fatture.filter(f => f.stato === 'pagata').reduce((a, f) => a + f.importo, 0);
  const inAttesa   = fatture.filter(f => f.stato !== 'pagata').reduce((a, f) => a + f.importo, 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-lg font-medium text-gray-100">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Panoramica completa</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Ore svolte / totali"  value={`${fmtH(oreSv)} / ${fmtH(oreTot)}`}  sub={`${pct(oreSv,oreTot)}% completato`}      color="blue" />
        <KpiCard label="Corsi attivi"          value={attivi}                                 sub={`${corsi.length} totali`}                 color="green" />
        <KpiCard label="Fatturato emesso"      value={fmt(fatturato)}                         sub={`su ${fmt(totale)} totale`}              color="amber" />
        <KpiCard label="Da fatturare"          value={fmt(daFatturare)}                       sub={daFatturare > 0 ? 'da emettere' : 'tutto fatturato'} color={daFatturare > 0 ? 'amber' : 'green'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Corsi progress */}
        <div className="lg:col-span-3 card">
          <div className="card-header">
            <h2 className="text-sm font-medium text-gray-200">Avanzamento corsi</h2>
            <span className="text-xs text-gray-500">{corsi.length} commesse</span>
          </div>
          <div className="divide-y divide-gray-800">
            {corsi.length === 0 && (
              <div className="p-5 text-sm text-gray-500 text-center">Nessun corso. Aggiungine uno dalla sezione Corsi.</div>
            )}
            {corsi.map(c => {
              const pOre = pct(c.oreSv, c.oreTot);
              const pFat = pct(c.fatturato, c.oreTot * c.tariffa);
              return (
                <div key={c.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-gray-200">{c.nome}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{c.cliente} · {c.commessa}</div>
                    </div>
                    <span className={c.stato === 'aperto' ? 'badge-open' : 'badge-closed'}>
                      {c.stato}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Ore svolte</span>
                        <span>{fmtH(c.oreSv)} / {fmtH(c.oreTot)} — {pOre}%</span>
                      </div>
                      <ProgressBar pct={pOre} color="bg-blue-500" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Fatturato</span>
                        <span>{fmt(c.fatturato)} / {fmt(c.oreTot * c.tariffa)} — {pFat}%</span>
                      </div>
                      <ProgressBar pct={pFat} color="bg-emerald-500" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fatture riepilogo */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="card-header">
              <h2 className="text-sm font-medium text-gray-200">Incassi</h2>
            </div>
            <div className="card-body space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">Incassato</span>
                <span className="text-sm font-medium text-emerald-300">{fmt(incassato)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">In attesa</span>
                <span className="text-sm font-medium text-amber-300">{fmt(inAttesa)}</span>
              </div>
              <div className="border-t border-gray-800 pt-2 flex justify-between items-center">
                <span className="text-xs text-gray-400">Totale emesso</span>
                <span className="text-sm font-medium text-gray-200">{fmt(incassato + inAttesa)}</span>
              </div>
            </div>
          </div>

          {daFatturare > 0 && (
            <div className="flex gap-2 p-3 bg-amber-950/30 border border-amber-900/50 rounded-xl">
              <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-medium text-amber-300">Da fatturare</div>
                <div className="text-xs text-amber-400/80 mt-0.5">{fmt(daFatturare)} ancora da emettere</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
