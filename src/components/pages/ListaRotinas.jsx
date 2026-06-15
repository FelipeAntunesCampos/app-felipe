import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { Link } from 'react-router-dom';

export default function ListaRotinas() {
  const [rotinas, setRotinas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function buscarRotinas() {
    try {
      setCarregando(true);
      const { data, error } = await supabase
        .from('rotinas')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setRotinas(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarRotinas();
  }, []);

  async function alternarStatus(id, concluida) {
    try {
      const { error } = await supabase
        .from('rotinas')
        .update({ concluida: !concluida })
        .eq('id', id);

      if (error) throw error;
      buscarRotinas();
    } catch (err) {
      console.error(err);
    }
  }

  // Cálculos de Progresso Reais
  const totalTarefas = rotinas.length;
  const concluidas = rotinas.filter(r => r.concluida).length;
  const porcentagem = totalTarefas > 0 ? Math.round((concluidas / totalTarefas) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER DE ROTINAS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>📅</span> Sistema de Hábitos & Performance
          </h1>
          <p className="text-slate-400 text-xs">Gerencie e acompanhe sua consistência comportamental diária.</p>
        </div>
        <Link 
          to="/nova" 
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 active:scale-98"
        >
          + Nova Rotina
        </Link>
      </div>

      {/* METRICA DE PROGRESSO DO DIA */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Progresso de Hoje</h3>
            <p className="text-slate-500 text-xs mt-0.5">{concluidas} de {totalTarefas} tarefas concluídas</p>
          </div>
          <div className="text-xl font-mono font-black text-indigo-400">{porcentagem}%</div>
        </div>
        
        {/* Barra de progresso customizada */}
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900/60">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(99,102,241,0.3)]"
            style={{ width: `${porcentagem}%` }}
          ></div>
        </div>
      </div>

      {/* LISTAGEM DE ROTINAS */}
      <div className="space-y-3">
        <h3 className="text-[11px] font-mono font-bold text-slate-500 tracking-wider uppercase px-1">
          📋 Hábitos Mapeados para Hoje
        </h3>

        {carregando ? (
          <div className="p-12 text-center text-slate-600 font-mono text-xs animate-pulse bg-[#0B0F19]/40 border border-slate-900 rounded-2xl">
            Sincronizando banco de hábitos...
          </div>
        ) : rotinas.length === 0 ? (
          <div className="p-16 text-center text-slate-500 text-xs border border-dashed border-slate-900 bg-[#0B0F19]/20 rounded-2xl space-y-2">
            <p>Nenhuma rotina agendada para hoje.</p>
            <p className="text-[10px] text-slate-600">Clique no botão acima para organizar o seu dia.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {rotinas.map((r) => (
              <div 
                key={r.id}
                onClick={() => alternarStatus(r.id, r.concluida)}
                className={`p-4 rounded-xl border transition-all duration-200 flex items-center justify-between cursor-pointer active:scale-[0.99] select-none ${
                  r.concluida 
                    ? "bg-slate-950/60 border-emerald-500/20 opacity-60" 
                    : "bg-[#0B0F19] border-slate-900 hover:border-slate-800 shadow-md"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                    r.concluida 
                      ? "bg-emerald-500 border-emerald-400 text-slate-950" 
                      : "border-slate-700 bg-slate-950 group-hover:border-slate-500"
                  }`}>
                    {r.concluida && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                  <span className={`text-xs font-semibold tracking-wide ${r.concluida ? "line-through text-slate-500" : "text-slate-200"}`}>
                    {r.nome}
                  </span>
                </div>

                {r.horario && (
                  <span className="font-mono text-[10px] bg-slate-950 text-slate-500 px-2 py-0.5 rounded border border-slate-900/60">
                    ⏱️ {r.horario}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}