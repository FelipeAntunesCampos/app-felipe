import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

export default function Diario() {
  const [notas, setNotas] = useState([]);
  const [conteudo, setConteudo] = useState('');
  const [sentimento, setSentimento] = useState('💪 Produtivo');
  const [enviando, setEnviando] = useState(false);

  async function carregarNotas() {
    const { data } = await supabase.from('diario_notas').select('*').order('created_at', { ascending: false });
    setNotas(data || []);
  }

  async function salvarNota(e) {
    e.preventDefault();
    if (!conteudo.trim()) return;
    setEnviando(true);
    try {
      const { error } = await supabase.from('diario_notas').insert([{ conteudo, sentimento }]);
      if (error) throw error;
      setConteudo('');
      carregarNotas();
    } catch (err) {
      alert("Erro ao salvar nota no diário.");
    } bits: {
      setEnviando(false);
    }
  }

  async function deletarNota(id) {
    await supabase.from('diario_notas').delete().eq('id', id);
    setNotas(notas.filter(n => n.id !== id));
  }

  useEffect(() => { carregarNotas(); }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Diário de Bordo</h1>
          <p className="text-slate-500 text-xs">Registre reflexões sobre seus hábitos e insights diários</p>
        </div>
        <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">← Voltar</Link>
      </div>

      {/* FORMULÁRIO DE REGISTRO */}
      <form onSubmit={salvarNota} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm mb-8 space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Como foi o seu dia hoje?</label>
          <textarea
            rows="3"
            value={conteudo}
            onChange={e => setConteudo(e.target.value)}
            placeholder="Anote seus aprendizados, bloqueios ou pequenas vitórias..."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 resize-none transition-colors"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['💪 Produtivo', '🧠 Focado', '☕ Relaxado', '😴 Cansado', '❌ Frustrado'].map(s => (
              <button
                key={s} type="button" onClick={() => setSentimento(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${sentimento === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button type="submit" disabled={enviando} className="bg-indigo-600 text-white font-semibold px-5 py-2 rounded-xl text-xs hover:bg-indigo-700 w-full sm:w-auto shadow-sm transition-colors">
            {enviando ? 'Salvando...' : 'Gravar Insights'}
          </button>
        </div>
      </form>

      {/* HISTÓRICO DE NOTAS */}
      <div className="space-y-4">
        {notas.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">Nenhum registro no diário ainda.</div>
        ) : (
          notas.map(n => (
            <div key={n.id} className="bg-white border border-slate-100 rounded-xl p-4 shadow-xs flex justify-between gap-4 items-start">
              <div>
                <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-600 border">{n.sentimento}</span>
                <p className="text-slate-700 text-xs mt-2.5 leading-relaxed">{n.conteudo}</p>
                <span className="text-[9px] text-slate-400 block mt-2 font-mono">{new Date(n.created_at).toLocaleDateString('pt-BR')}</span>
              </div>
              <button onClick={() => deletarNota(n.id)} className="text-slate-300 hover:text-rose-500 text-xs p-1">🗑️</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}