import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';

export default function FinancasViagens() {
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('despesa'); // Padrão como despesa para evitar erros
  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // 1. BUSCAR TRANSAÇÕES REAIS DO BANCO
  async function buscarTransacoes() {
    try {
      setCarregando(true);
      const { data, error } = await supabase
        .from('financas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTransacoes(data || []);
    } catch (err) {
      console.error(err);
      setErro('Erro ao carregar movimentações.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarTransacoes();
  }, []);

  // 2. SALVAR NOVA MOVIMENTAÇÃO (ALUGUEL, SALÁRIO, ETC)
  async function lidarComEnvio(e) {
    e.preventDefault();
    if (!descricao.trim() || !valor) return;

    try {
      const { error } = await supabase
        .from('financas')
        .insert([
          { 
            descricao: descricao.trim(), 
            valor: parseFloat(valor), 
            tipo: tipo // Aqui garante se vai como 'receita' ou 'despesa'
          }
        ]);

      if (error) throw error;

      // Limpa os campos e atualiza a lista
      setDescricao('');
      setValor('');
      setTipo('despesa');
      buscarTransacoes();
    } catch (err) {
      console.error(err);
      alert('Falha ao registrar movimentação.');
    }
  }

  // 3. CÁLCULO DO SALDO MATEMÁTICO REAL
  const saldoTotal = transacoes.reduce((acc, t) => {
    return t.tipo === 'receita' ? acc + t.valor : acc - t.valor;
  }, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER PREMIUM DE CAIXA */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-xl text-emerald-400">
            💵
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold tracking-tight text-white">Fluxo de Caixa Operacional</h1>
            <p className="text-slate-400 text-xs">Gestão integrada de receitas, despesas fixas e controle patrimonial.</p>
          </div>
        </div>

        {/* CONTADOR DE SALDO MATEMÁTICO EM TEMPO REAL */}
        <div className="bg-slate-950 border border-slate-900 px-5 py-3 rounded-xl font-mono text-right min-w-[180px] shadow-inner">
          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-widest">Saldo Consolidado</span>
          <span className={`text-xl font-black ${saldoTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {carregando ? '...' : `R$ ${saldoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </span>
        </div>
      </div>

      {/* FORMULÁRIO ESTRUTURADO COM SELECT DE TIPO */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl space-y-4 shadow-2xl">
        <h3 className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase px-0.5">
          ⚡ Registrar Nova Movimentação
        </h3>
        
        <form onSubmit={lidarComEnvio} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          
          {/* Campo Descrição */}
          <input 
            type="text" 
            placeholder="Descrição (Ex: Aluguel, Prolabore)..." 
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-emerald-500/20 transition-all font-medium"
            required
          />
          
          {/* Campo Valor */}
          <input 
            type="number" 
            step="0.01"
            placeholder="Valor R$..." 
            value={valor}
            onChange={e => setValor(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-emerald-400 placeholder-slate-600 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-emerald-500/20 transition-all font-mono"
            required
          />

          {/* CHAVE DA CORREÇÃO: Select do Tipo de Lançamento */}
          <select
            value={tipo}
            onChange={e => setTipo(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-emerald-500/20 transition-all font-medium cursor-pointer"
          >
            <option value="despesa" className="bg-slate-950 text-rose-400">🔻 Saída (Despesa)</option>
            <option value="receita" className="bg-slate-950 text-emerald-400">🔺 Entrada (Receita)</option>
          </select>

          {/* Botão de Envio */}
          <button 
            type="submit" 
            className="w-full bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs py-3 rounded-xl transition-all uppercase tracking-wider font-mono active:scale-98 cursor-pointer shadow-md"
          >
            Lançar Registro
          </button>
        </form>
      </div>

      {/* HISTÓRICO DE LANÇAMENTOS - TABELA PREMUM HIGH-CONTRAST */}
      <div className="bg-[#0B0F19] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-900 bg-slate-950/40">
          <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">
            📋 Histórico Recente de Lançamentos
          </h3>
        </div>

        {carregando ? (
          <div className="p-6 text-center text-slate-500 font-mono text-xs animate-pulse">Carregando registros de caixa...</div>
        ) : erro ? (
          <div className="p-6 text-center text-rose-400 font-mono text-xs">{erro}</div>
        ) : transacoes.length === 0 ? (
          <div className="p-10 text-center text-slate-600 text-xs">Nenhuma movimentação lançada no caixa operacional.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/20 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
                  <th className="px-6 py-3.5 font-bold">Descrição</th>
                  <th className="px-6 py-3.5 font-bold">Tipo</th>
                  <th className="px-6 py-3.5 font-bold text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-medium">
                {transacoes.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="px-6 py-4 text-slate-200 font-sans font-semibold">{t.descricao}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        t.tipo === 'receita' 
                          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/5 border-rose-500/20 text-rose-400'
                      }`}>
                        {t.tipo === 'receita' ? 'RECEITA' : 'DESPESA'}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-mono font-bold ${
                      t.tipo === 'receita' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {t.tipo === 'receita' ? '+' : '-'} R$ {t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}