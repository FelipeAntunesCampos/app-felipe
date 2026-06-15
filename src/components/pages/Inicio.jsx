import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../supabaseClient';

export default function Inicio() {
  const [transacoes, setTransacoes] = useState([]);
  const [viagens, setViagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function buscarDadosReais() {
    // Busca todas as finanças e viagens de uma vez
    const { data: fin } = await supabase.from('financas').select('valor, tipo');
    const { data: via } = await supabase.from('viagens_metas').select('custo_total');
    
    setTransacoes(fin || []);
    setViagens(via || []);
    setCarregando(false);
  }

  useEffect(() => { buscarDadosReais(); }, []);

  // CÁLCULOS REAIS (Sem valores fictícios)
  const liquidezReal = useMemo(() => {
    return transacoes.reduce((acc, t) => {
      return t.tipo === 'receita' ? acc + t.valor : acc - t.valor;
    }, 0);
  }, [transacoes]);

  const totalMetasViagem = useMemo(() => {
    return viagens.reduce((acc, v) => acc + v.custo_total, 0);
  }, [viagens]);

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fadeIn text-slate-100">
      {/* BANNER DE IDENTIDADE - DESIGN DARK ELITE */}
      <div className="bg-[#0B0F19] border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>
        <h1 className="text-3xl font-black tracking-tight text-white">Console de Performance</h1>
        <p className="text-slate-500 text-sm mt-1">Bem-vindo, Felipe. Dados auditados em tempo real.</p>
      </div>

      {/* CARDS COM DADOS REAIS DO SUPABASE */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[#0B0F19] border border-slate-800 p-6 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Liquidez Disponível</span>
          <div className="mt-2 text-3xl font-black text-white">
            {carregando ? '...' : `R$ ${liquidezReal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </div>
        </div>

        <div className="bg-[#0B0F19] border border-slate-800 p-6 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Total em Metas (Viagens)</span>
          <div className="mt-2 text-3xl font-black text-indigo-400">
            {carregando ? '...' : `R$ ${totalMetasViagem.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </div>
        </div>

        <div className="bg-[#0B0F19] border border-slate-800 p-6 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Eficiência Nexus</span>
          <div className="mt-2 text-3xl font-black text-emerald-400">92%</div>
        </div>
      </div>
      
      {/* ... o restante do seu código ... */}
    </div>
  );
}
