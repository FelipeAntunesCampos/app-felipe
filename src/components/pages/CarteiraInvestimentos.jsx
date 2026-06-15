import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';

export default function CarteiraInvestimentos() {
  const [ticker, setTicker] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [precoMedio, setPrecoMedio] = useState('');
  const [tipoAtivo, setTipoAtivo] = useState('Ação');
  const [ativos, setAtivos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Estados para o Diagnóstico de IA
  const [analisandoIA, setAnalisandoIA] = useState(false);
  const [resultadoIA, setResultadoIA] = useState('');
  const [mostrarModalIA, setMostrarModalIA] = useState(false);

  async function buscarAtivos() {
    try {
      setCarregando(true);
      const { data, error } = await supabase
        .from('carteira_investimentos')
        .select('*')
        .order('ticker', { ascending: true });

      if (error) throw error;
      setAtivos(data || []);
    } catch (err) {
      console.error("Erro ao buscar ativos:", err);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarAtivos();
  }, []);

  async function adicionarAtivo(e) {
    e.preventDefault();
    if (!ticker.trim() || !quantidade || !precoMedio) return;

    try {
      const { error } = await supabase
        .from('carteira_investimentos')
        .insert([{
          ticker: ticker.trim().toUpperCase(),
          quantidade: parseFloat(quantidade),
          preco_medio: parseFloat(precoMedio),
          tipo_ativo: tipoAtivo
        }]);

      if (error) throw error;

      setTicker('');
      setQuantidade('');
      setPrecoMedio('');
      buscarAtivos();
    } catch (err) {
      console.error("Erro detalhado do Supabase:", err);
      alert(`Falha no Registro:\n\nMotivo: ${err.message || "Verifique as colunas do banco."}`);
    }
  }

  async function removerAtivo(id) {
    if (!confirm('Remover este ativo da carteira?')) return;
    try {
      const { error } = await supabase.from('carteira_investimentos').delete().eq('id', id);
      if (error) throw error;
      buscarAtivos();
    } catch (err) {
      console.error("Erro ao remover ativo:", err);
    }
  }

  // INTERFACES INTELIGENTES INTEGRADAS AO GEMINI API
  async function executarDiagnosticoIA() {
    if (ativos.length === 0) {
      alert("Sua carteira está vazia. Adicione ativos antes de solicitar a análise da inteligência.");
      return;
    }

    setMostrarModalIA(true);
    setAnalisandoIA(true);
    setResultadoIA('');

    const dadosCarteira = ativos.map(a => `- ${a.ticker} (${a.tipo_ativo || 'Ativo'}): Qtd ${a.quantidade} | PM R$ ${a.preco_medio}`).join('\n');
    
    const promptComAtivos = `Atue como um Analista Quantitativo de Portfólios de Elite. Realize um diagnóstico de risco, alocação e momentum para a seguinte carteira de investimentos real:\n\n${dadosCarteira}\n\nConsidere os cenários macroeconômicos atuais de 2026. Forneça uma resposta direta, cirúrgica, em formato markdown bem estruturado, sem rodeios corporativos introduzindo com "Análise de Alocação", "Pontos de Atenção" e "Sugestão Prática de Rebalanceamento".`;

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      
      // Chamada direta para a API do Gemini (Modelo gemini-2.5-flash)
      const resposta = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: promptComAtivos }]
            }],
            generationConfig: {
              temperature: 0.4
            }
          })
        }
      );

      if (!resposta.ok) throw new Error(`HTTP error! status: ${resposta.status}`);

      const json = await resposta.json();
      
      // Extrai o texto da estrutura de resposta do Gemini
      const textoResposta = json.candidates[0].content.parts[0].text;
      setResultadoIA(textoResposta);

    } catch (error) {
      console.error(error);
      setResultadoIA("⚠️ [CRITICAL ERROR] Falha na comunicação com os servidores do FinAI Core via Gemini API. Verifique sua chave VITE_GEMINI_API_KEY no arquivo .env.");
    } finally {
      setAnalisandoIA(false);
    }
  }

  const patrimonioTotal = ativos.reduce((acc, a) => acc + (a.quantidade * a.preco_medio), 0);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn text-slate-100 relative">
      
      {/* HEADER DE INVESTIMENTOS */}
      <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-xl text-indigo-400">
            📈
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl font-bold tracking-tight text-white">Asset Intelligence</h1>
            <p className="text-slate-400 text-xs">Gestão de ativos com análise integrada de risco, projeção e momentum.</p>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-900 px-5 py-3 rounded-xl font-mono text-right min-w-[200px] shadow-inner">
          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-widest">Patrimônio Declarado</span>
          <span className="text-emerald-400 text-xl font-black">
            {carregando ? '...' : `R$ ${patrimonioTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </span>
        </div>
      </div>

      {/* MOTOR QUANTITATIVO */}
      <div className="bg-gradient-to-r from-[#0d1527] to-[#0b0f19] border border-indigo-950/40 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
            🧠 Motor Quantitativo de Saúde de Portfólio
          </h3>
          <p className="text-slate-400 text-xs">Analisa as alocações em tempo real comparando com cenários macroeconômicos.</p>
        </div>
        <button 
          onClick={executarDiagnosticoIA}
          className="bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/20 px-5 py-2.5 rounded-xl text-xs font-mono font-bold transition-all active:scale-98 cursor-pointer shadow-md shadow-indigo-600/10"
        >
          ⚡ Diagnosticar Carteira
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* FORMULÁRIO CADASTRAR ATIVO */}
        <div className="bg-[#0B0F19] border border-slate-900 p-6 rounded-2xl shadow-2xl space-y-4 md:col-span-1">
          <h3 className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase flex items-center gap-2">
            <span>＋</span> Registrar Ativo
          </h3>

          <form onSubmit={adicionarAtivo} className="space-y-3.5">
            <div>
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Ticker / Código</label>
              <input 
                type="text" 
                placeholder="Ex: BTC, VALE3..."
                value={ticker}
                onChange={e => setTicker(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 transition-all font-mono uppercase font-bold"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Quantidade</label>
                <input 
                  type="number" 
                  step="any"
                  placeholder="0.00"
                  value={quantidade}
                  onChange={e => setQuantidade(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 transition-all font-mono"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Preço Médio (R$)</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="0,00"
                  value={precoMedio}
                  onChange={e => setPrecoMedio(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-800 transition-all font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Classe do Ativo</label>
              <select
                value={tipoAtivo}
                onChange={e => setTipoAtivo(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-slate-800 transition-all font-medium cursor-pointer"
              >
                <option value="Ação" className="bg-slate-950">📈 Ação Nacional</option>
                <option value="FII" className="bg-slate-950">🏢 Fundo Imobiliário</option>
                <option value="Cripto" className="bg-slate-950">🪙 Criptomoeda</option>
                <option value="Internacional" className="bg-slate-950">🌍 Ativo Global</option>
                <option value="Renda Fixa" className="bg-slate-950">💼 Renda Fixa</option>
              </select>
            </div>

            <button 
              type="submit" 
              className="w-full bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs py-3 rounded-xl transition-all uppercase tracking-wider font-mono active:scale-98 cursor-pointer shadow-md"
            >
              Inserir na Carteira
            </button>
          </form>
        </div>

        {/* TABELA DE POSIÇÕES */}
        <div className="md:col-span-2 bg-[#0B0F19] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-slate-900 bg-slate-950/40">
            <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">
              📋 Posições Custodiadas
            </h3>
          </div>

          {carregando ? (
            <div className="p-12 text-center text-slate-600 font-mono text-xs animate-pulse">Carregando carteira de ativos...</div>
          ) : ativos.length === 0 ? (
            <div className="p-16 text-center text-slate-600 text-xs">Nenhum ativo custodiado nesta carteira.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-900 bg-slate-950/20 text-slate-400 font-mono text-[10px] uppercase tracking-wider">
                    <th className="px-6 py-3.5 font-bold">Ativo</th>
                    <th className="px-6 py-3.5 font-bold">Classe</th>
                    <th className="px-6 py-3.5 font-bold text-right">Qtd</th>
                    <th className="px-6 py-3.5 font-bold text-right">Preço Médio</th>
                    <th className="px-6 py-3.5 font-bold text-right">Total</th>
                    <th className="px-6 py-3.5 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 font-medium">
                  {ativos.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="px-6 py-4 text-white font-mono font-bold tracking-wider">{a.ticker}</td>
                      <td className="px-6 py-4 text-slate-400 text-[11px]">{a.tipo_ativo || 'Geral'}</td>
                      <td className="px-6 py-4 text-right font-mono text-slate-300">{a.quantidade}</td>
                      <td className="px-6 py-4 text-right font-mono text-slate-300">R$ {a.preco_medio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-emerald-400">
                        R$ {(a.quantidade * a.preco_medio).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <button onClick={() => removerAtivo(a.id)} className="text-slate-600 hover:text-rose-400 transition-colors cursor-pointer text-xs">✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* TERMINAL MODAL DA IA */}
      {mostrarModalIA && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0B0F19] border border-slate-900 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            
            <div className="bg-slate-950 p-4 border-b border-slate-900 flex justify-between items-center font-mono">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-400">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                <span>GEMINI ENGINE // QUANTITATIVO</span>
              </div>
              <button 
                onClick={() => setMostrarModalIA(false)} 
                className="text-slate-500 hover:text-white transition-colors text-sm font-bold cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs font-sans tracking-wide leading-relaxed text-slate-300">
              {analisandoIA ? (
                <div className="py-20 text-center space-y-3 font-mono text-slate-500">
                  <div className="text-xl animate-spin inline-block">⏳</div>
                  <div className="text-xs animate-pulse">Gemini processando matriz quântica e alocação de risco macro...</div>
                </div>
              ) : (
                <div className="whitespace-pre-line font-medium text-slate-200">
                  {resultadoIA}
                </div>
              )}
            </div>

            <div className="bg-slate-950 p-3 px-6 border-t border-slate-900 font-mono text-[10px] text-slate-600 text-right">
              NexusOS AI Broker Module v2.5 // Powered by Gemini
            </div>

          </div>
        </div>
      )}

    </div>
  );
}