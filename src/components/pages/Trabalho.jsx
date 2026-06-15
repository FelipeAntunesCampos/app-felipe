import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';

export default function Trabalho() {
  const [tarefa, setTarefa] = useState('');
  const [projeto, setProjeto] = useState('');
  const [prioridade, setPrioridade] = useState('Média');
  const [backlog, setBacklog] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function buscarTarefas() {
    try {
      setCarregando(true);
      const { data, error } = await supabase
        .from('backlog')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBacklog(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarTarefas();
  }, []);

  async function adicionarTarefa(e) {
    e.preventDefault();
    if (!tarefa.trim()) return;

    try {
      const { error } = await supabase
        .from('backlog')
        .insert([{ 
          tarefa: tarefa.trim(), 
          projeto: projeto.trim() || 'Geral', 
          prioridade 
        }]);

      if (error) throw error;
      setTarefa('');
      setProjeto('');
      setPrioridade('Média');
      buscarTarefas();
    } catch (err) {
      console.error(err);
    }
  }

  async function removerTarefa(id) {
    try {
      const { error } = await supabase.from('backlog').delete().eq('id', id);
      if (error) throw error;
      buscarTarefas();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER DE TRABALHO */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl flex items-center gap-4">
        <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-xl text-amber-400">
          💼
        </div>
        <div className="space-y-0.5">
          <h1 className="text-xl font-bold tracking-tight text-white">Workplace Central</h1>
          <p className="text-slate-400 text-xs">Gerenciamento ágil de demandas, prazos e entregas de projetos profissionais.</p>
        </div>
      </div>

      {/* FORMULÁRIO DE INSERÇÃO DARK PREMIUM */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-2xl space-y-4">
        <h3 className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase px-0.5">
          ⚡ Nova Demanda de Escopo
        </h3>
        
        <form onSubmit={adicionarTarefa} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input 
            type="text" 
            placeholder="O que precisa ser feito?..."
            value={tarefa}
            onChange={e => setTarefa(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
            required
          />
          
          <input 
            type="text" 
            placeholder="Projeto / Contexto (Opcional)..."
            value={projeto}
            onChange={e => setProjeto(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium"
          />

          <select
            value={prioridade}
            onChange={e => setPrioridade(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-medium cursor-pointer"
          >
            <option value="Alta" className="bg-slate-950 text-rose-400">🔴 Prioridade Alta</option>
            <option value="Média" className="bg-slate-950 text-amber-400">🟡 Prioridade Média</option>
            <option value="Baixa" className="bg-slate-950 text-sky-400">🔵 Prioridade Baixa</option>
          </select>

          <button 
            type="submit" 
            className="w-full bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs py-3 rounded-xl transition-all uppercase tracking-wider font-mono active:scale-98 cursor-pointer shadow-md"
          >
            Inserir
          </button>
        </form>
      </div>

      {/* DASHBOARD DO BACKLOG DE ENTREGAS */}
      <div className="bg-[#0B0F19] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-900 bg-slate-950/40 flex justify-between items-center">
          <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">
            📦 Backlog de Demandas Cadastradas
          </h3>
          <span className="bg-slate-950 text-slate-400 border border-slate-900 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold">
            {backlog.length} abertas
          </span>
        </div>

        {carregando ? (
          <div className="p-12 text-center text-slate-600 font-mono text-xs animate-pulse">
            Sincronizando repositório de sprints profissionais...
          </div>
        ) : backlog.length === 0 ? (
          <div className="p-16 text-center text-slate-600 text-xs">Nenhum cartão ou entrega pendente no backlog.</div>
        ) : (
          <div className="divide-y divide-slate-900/60">
            {backlog.map((item) => (
              <div key={item.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-900/10 transition-colors gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-200 tracking-wide">{item.tarefa}</p>
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-950 border border-slate-900 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-wider">
                      📁 {item.projeto}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      item.prioridade === 'Alta' ? 'bg-rose-500/5 border-rose-500/20 text-rose-400' :
                      item.prioridade === 'Média' ? 'bg-amber-500/5 border-amber-500/20 text-amber-400' :
                      'bg-sky-500/5 border-sky-500/20 text-sky-400'
                    }`}>
                      {item.prioridade.toUpperCase()}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => removerTarefa(item.id)}
                  className="text-slate-600 hover:text-rose-400 p-2 rounded-lg transition-colors cursor-pointer text-xs font-bold"
                  title="Concluir Demanda"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}