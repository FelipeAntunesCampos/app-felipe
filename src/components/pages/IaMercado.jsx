import { useState } from 'react';

export default function IaMercado() {
  const [ativo, setAtivo] = useState('');
  const [paragrafos, setParagrafos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  async function analisarComIAReal(e) {
    e.preventDefault();
    if (!ativo.trim()) return;

    setCarregando(true);
    setParagrafos([]);
    setErro(null);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY ? import.meta.env.VITE_GEMINI_API_KEY.trim() : null;

    if (!apiKey) {
      setErro("Configuração Ausente: A variável 'VITE_GEMINI_API_KEY' não está configurada no seu arquivo .env.");
      setCarregando(false);
      return;
    }

    const promptConfigurado = `Você é um experiente analista de mercado financeiro internacional. Escreva um relatório resumido focado no ativo "${ativo.toUpperCase()}". 
    Você deve estruturar sua resposta OBRIGATORIAMENTE em exatamente 4 parágrafos independentes, separando cada parágrafo por uma única quebra de linha. Não use tópicos, hífens, asteriscos ou títulos:
    Parágrafo 1 (Momentum): Análise do momento atual e fluxo técnico de mercado do ativo.
    Parágrafo 2 (Veredito): Recomendação explícita (se a alocação é segura ou de alto risco) mediante o atual macro global.
    Parágrafo 3 (Projeção): Tendência estimada de preço e alvo técnico para o ativo nos próximos meses.
    Parágrafo 4 (Risco): Uma diretriz prática de proteção patrimonial ou dimensionamento de posição para este ativo.`;

    try {
      // ATUALIZAÇÃO SENSÍVEL: Batendo na API v1 estável utilizando o motor estável gemini-2.5-flash
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptConfigurado }] }]
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.error?.message || "Erro de resposta dos servidores da API Google.");
      }

    const data = await response.json();
    const textoCru = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (textoCru) {
      // Realiza o split e limpa resíduos indesejados de markdown que o LLM possa retornar
      const blocos = textoCru
        .split('\n')
        .map(p => p.replace(/[*#\-]/g, '').trim())
        .filter(p => p !== '');
      
      setParagrafos(blocos);
    } else {
      throw new Error("O formato da resposta recebida da IA é inválido.");
    }

    } catch (err) {
      console.error(err);
      setErro(err.message || "Falha na requisição.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-8 animate-fadeIn text-slate-100">
      
      {/* TERMINAL BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-5">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            🤖 FinAI Cognitive Terminal
          </h1>
          <p className="text-slate-400 text-xs mt-1 font-medium">
            Mapeamento quantitativo e inteligência preditiva via rede neural Gemini 2.5.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#0b1329] border border-slate-800 px-3 py-1.5 rounded-xl text-[10px] font-mono text-emerald-400 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          GEMINI 2.5 FLASH ACTIVE
        </div>
      </div>

      {/* ENTRADA DE DADOS */}
      <div className="bg-[#0b1329]/40 backdrop-blur-md p-6 rounded-3xl border border-slate-800/80 shadow-2xl relative overflow-hidden">
        <form onSubmit={analisarComIAReal} className="flex flex-col sm:flex-row gap-2.5">
          <input 
            type="text" 
            placeholder="Entre com o código do ativo (Ex: BTC, ETH, PETR4, IVVB11)..." 
            value={ativo}
            onChange={e => setAtivo(e.target.value)}
            className="flex-1 px-4 py-3.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500 placeholder-slate-600 tracking-wide transition-all"
            disabled={carregando}
          />
          <button 
            type="submit" 
            disabled={carregando || !ativo.trim()} 
            className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-7 py-3.5 rounded-xl text-xs transition-all disabled:bg-slate-800/80 disabled:text-slate-500 cursor-pointer uppercase tracking-wider shadow-lg shadow-emerald-500/5"
          >
            {carregando ? '⚙️ CONSULTANDO MODELO...' : '⚡ ESCANEAR ATIVO'}
          </button>
        </form>

        {erro && (
          <div className="mt-4 bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-xs text-rose-400 flex items-start gap-2.5 font-mono">
            <span>⚠️</span>
            <p>{erro}</p>
          </div>
        )}
      </div>

      {/* EXIBIÇÃO DE COGNITIVE CARDS EM GRID ASSESTRADO */}
      {paragrafos.length >= 4 && !erro && (
        <div className="space-y-4 animate-fadeIn">
          
          <div className="flex items-center gap-2 px-1">
            <span className="text-emerald-400 font-mono font-bold text-[10px] tracking-widest uppercase">
              AUDITORIA ANALÍTICA DE {ativo.toUpperCase()} CONCLUÍDA
            </span>
            <div className="flex-1 h-px bg-slate-800"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* CARD 1 */}
            <div className="bg-slate-950/60 border border-slate-850 p-6 rounded-2xl space-y-3 shadow-xl hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-slate-500 tracking-widest uppercase">01 / MOMENTUM ATUAL</span>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-400">STRUCTURE</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed text-justify font-sans">{paragrafos[0]}</p>
            </div>

            {/* CARD 2 */}
            <div className="bg-gradient-to-b from-slate-950 to-[#0c1924]/40 border border-emerald-500/20 p-6 rounded-2xl space-y-3 shadow-xl transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-widest uppercase">02 / VEREDITO MACRO</span>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">CORE VALUE</span>
              </div>
              <p className="text-slate-200 text-xs leading-relaxed text-justify font-medium font-sans">{paragrafos[1]}</p>
            </div>

            {/* CARD 3 */}
            <div className="bg-slate-950/60 border border-slate-850 p-6 rounded-2xl space-y-3 shadow-xl hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase">03 / TENDÊNCIA TÉCNICA</span>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">PROJECTION</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed text-justify font-sans">{paragrafos[2]}</p>
            </div>

            {/* CARD 4 */}
            <div className="bg-gradient-to-b from-slate-950 to-[#1c1610]/40 border border-amber-500/20 p-6 rounded-2xl space-y-3 shadow-xl transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-amber-400 tracking-widest uppercase">04 / GESTÃO DE RISCO</span>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold">EXECUTIVE</span>
              </div>
              <p className="text-slate-200 text-xs leading-relaxed text-justify font-sans">{paragrafos[3]}</p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}