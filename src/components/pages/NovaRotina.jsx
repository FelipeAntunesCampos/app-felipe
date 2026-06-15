import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];

export default function NovaRotina() {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [horario, setHorario] = useState('');
  const [diasSelecionados, setDiasSelecionados] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  function alternarDia(dia) {
    if (diasSelecionados.includes(dia)) {
      setDiasSelecionados(diasSelecionados.filter(d => d !== dia));
    } else {
      setDiasSelecionados([...diasSelecionados, dia]);
    }
  }

  async function salvarRotina(e) {
    e.preventDefault();
    if (!titulo || !horario || diasSelecionados.length === 0) {
      alert("Por favor, preencha o Título, Horário e escolha ao menos um Dia da Semana.");
      return;
    }

    setEnviando(true);
    try {
      const { error } = await supabase.from('rotinas').insert([
        { 
          titulo, 
          descricao, 
          horario, 
          dias_semana: diasSelecionados 
        }
      ]);

      if (error) throw error;
      navigate('/'); // Volta para a página de listagem
    } catch (err) {
      alert("Erro ao salvar rotina: " + err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="mb-6">
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
          ← Voltar para a listagem
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Adicionar Nova Rotina</h1>
      </div>

      <form onSubmit={salvarRotina} className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Título da Rotina *</label>
          <input 
            type="text" 
            placeholder="Ex: Ir à Academia, Estudar React, Meditar..." 
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm transition-colors text-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Descrição / Notas (Opcional)</label>
          <textarea 
            rows="3"
            placeholder="Alguma anotação complementar sobre essa atividade..." 
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm transition-colors resize-none text-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Horário de Execução *</label>
          <input 
            type="time" 
            value={horario}
            onChange={e => setHorario(e.target.value)}
            className="w-full max-w-xs px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 text-sm transition-colors font-mono text-slate-800"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Dias da Semana *</label>
          <div className="flex flex-wrap gap-2">
            {DIAS.map(dia => {
              const ativo = diasSelecionados.includes(dia);
              return (
                <button
                  key={dia}
                  type="button"
                  onClick={() => alternarDia(dia)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${ativo ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                  {dia}
                </button>
              );
            })}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={enviando}
          className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-semibold py-3 rounded-xl transition-all shadow-md text-sm mt-2"
        >
          {enviando ? 'Salvando...' : 'Criar Rotina'}
        </button>
      </form>
    </div>
  );
}