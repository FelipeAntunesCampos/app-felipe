import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../supabaseClient';

export default function Viagens() {
  const [destino, setDestino] = useState('');
  const [dataViagem, setDataViagem] = useState('');
  const [custoTotal, setCustoTotal] = useState('');
  const [listaViagens, setListaViagens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // 1. BUSCAR VIAGENS DO SUPABASE
  async function buscarViagens() {
    try {
      setCarregando(true);
      const { data, error } = await supabase
        .from('viagens_metas')
        .select('*')
        .order('data_viagem', { ascending: true });

      if (error) throw error;
      setListaViagens(data || []);
    } catch (err) {
      console.error(err);
      setErro('Falha ao conectar com o banco de dados de viagens.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarViagens();
  }, []);

  // 2. ADICIONAR NOVA META DE VIAGEM REAL
  async function lidarComEnvio(e) {
    e.preventDefault();
    if (!destino.trim() || !dataViagem || !custoTotal) return;

    try {
      const { error } = await supabase
        .from('viagens_metas')
        .insert([
          {
            destino: destino.trim(),
            data_viagem: dataViagem,
            custo_total: parseFloat(custoTotal)
          }
        ]);

      if (error) throw error;

      // Reset dos inputs e recarga da lista
      setDestino('');
      setDataViagem('');
      setCustoTotal('');
      buscarViagens();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar nova meta de viagem.');
    }
  }

  // 3. DELETAR UMA META CONCLUÍDA OU CANCELADA
  async function deletarViagem(id) {
    if (!confirm('Deseja remover este planejamento de viagem?')) return;
    try {
      const { error } = await supabase
        .from('viagens_metas')
        .delete()
        .eq('id', id);

      if (error) throw error;
      buscarViagens();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir registro.');
    }
  }

  // 4. METRICAS CONSOLIDADAS DO MODULO (Sem dados fictícios)
  const metricasViagens = useMemo(() => {
    const totalAcumulado = listaViagens.reduce((acc, v) => acc + v.custo_total, 0);
    return {
      totalOrcado: totalAcumulado,
      quantidade: listaViagens.length
    };
  }, [listaViagens]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER ISOLADO E EXCLUSIVO DE VIAGENS */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-xl text-indigo-400 shadow-inner">
            ✈️
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold tracking-tight text-white">Planejamento Estratégico de Viagens</h1>
            <p className="text-slate-400 text-xs">Aba dedicada ao controle de metas, aportes de lifestyle e destinos futuros.</p>
          </div>
        </div>

        {/* METRICA REAL EM TEMPO REAL */}
        <div className="bg-slate-950 border border-slate-900 px-5 py-3 rounded-xl font-mono text-right min-w-[180px] shadow-inner">
          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-widest">Orçamento Alocado</span>
          <span className="text-indigo-400 text-xl font-black">
            {carregando ? '...' : `R$ ${metricasViagens.totalOrcado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* FORMULÁRIO DE LANÇAMENTO */}
        <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl space-y-4 shadow-2xl md:col-span-1">
          <h3 className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase px-0.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> Mapear Destino
          </h3>
          
          <form onSubmit={lidarComEnvio} className="space-y-3.5">
            <div>
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Local de Destino</label>
              <input 
                type="text" 
                placeholder="Ex: Tóquio, Paris, Nova York..."
                value={destino}
                onChange={e => setDestino(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-semibold"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Data Prevista de Embarque</label>
              <input 
                type="date" 
                value={dataViagem}
                onChange={e => setDataViagem(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-mono"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Custo Total Previsto (R$)</label>
              <input 
                type="number" 
                step="0.01"
                placeholder="R$ 0,00"
                value={custoTotal}
                onChange={e => setCustoTotal(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-indigo-400 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-indigo-500/20 transition-all font-mono font-bold"
                required
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs py-3.5 rounded-xl transition-all uppercase tracking-wider font-mono active:scale-98 cursor-pointer shadow-md mt-2"
            >
              Fixar Meta de Viagem
            </button>
          </form>
        </div>

        {/* CONTAINER DINÂMICO DE METAS EM EXECUÇÃO */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-[11px] font-mono font-bold text-slate-500 tracking-wider uppercase px-1">
            ✈️ Roteiros Ativos & Cronogramas de Aporte
          </h3>

          {carregando ? (
            <div className="p-12 text-center text-slate-600 font-mono text-xs animate-pulse bg-[#0B0F19]/40 border border-slate-900 rounded-2xl">
              Sincronizando painel de rotas internacionais...
            </div>
          ) : erro ? (
            <div className="p-6 text-center text-rose-400 font-mono text-xs border border-rose-950/30 bg-rose-950/5 rounded-2xl">{erro}</div>
          ) : listaViagens.length === 0 ? (
            <div className="p-16 text-center text-slate-600 text-xs border border-dashed border-slate-900 bg-[#0B0F19]/10 rounded-2xl">
              Nenhuma viagem listada. Agende seu próximo destino usando o formulário ao lado.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listaViagens.map((v) => {
                // Algoritmo Real de Aporte Mensal Inteligente
                const hoje = new Date();
                const alvo = new Date(v.data_viagem);
                const diferencaMeses = (alvo.getFullYear() - hoje.getFullYear()) * 12 + (alvo.getMonth() - hoje.getMonth());
                
                const mesesRestantes = diferencaMeses > 0 ? diferencaMeses : 1;
                const aporteMensal = v.custo_total / mesesRestantes;

                return (
                  <div key={v.id} className="bg-[#0B0F19] border border-slate-900 p-5 rounded-2xl space-y-4 relative overflow-hidden group hover:border-slate-800 transition-all duration-300 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <h4 className="text-white font-bold text-sm tracking-tight group-hover:text-indigo-400 transition-colors">{v.destino}</h4>
                        <span className="text-[10px] text-slate-500 font-mono font-semibold block">
                          📅 {new Date(v.data_viagem + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => deletarViagem(v.id)}
                        className="text-slate-600 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer text-xs"
                        title="Remover Meta"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="pt-3 border-t border-slate-900/80 flex justify-between items-baseline">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Custo Previsto</span>
                        <span className="text-slate-300 font-mono text-xs font-bold">
                          R$ {v.custo_total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[9px] text-emerald-500 font-black block uppercase tracking-wider">Aporte / Mês</span>
                        <span className="text-emerald-400 font-mono font-black text-sm">
                          R$ {aporteMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>

                    {/* Pequena Tag de Tempo Inteligente */}
                    <div className="text-[9px] font-mono font-bold text-slate-600 text-right">
                      {diferencaMeses > 0 ? `${diferencaMeses} meses restantes` : 'Embarque este mês'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}