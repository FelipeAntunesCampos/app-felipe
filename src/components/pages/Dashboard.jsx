import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

export default function Dashboard() {
  const [perfil, setPerfil] = useState({ xp: 0, nivel: 1, streak_atual: 3 });
  const [dadosSemanais, setDadosSemanais] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarDashboard() {
    try {
      // Busca o perfil do usuário ou usa um padrão se a tabela estiver limpa
      const { data: p } = await supabase.from('perfil_usuario').select('*').maybeSingle();
      if (p) setPerfil(p);

      // Simulação de dados analíticos para preencher o gráfico visual
      setDadosSemanais([
        { dia: 'Seg', concluido: true },
        { dia: 'Ter', concluido: true },
        { dia: 'Qua', concluido: false },
        { dia: 'Qui', concluido: true },
        { dia: 'Sex', concluido: true },
        { dia: 'Sáb', concluido: false },
        { dia: 'Dom', concluido: true },
      ]);
    } catch (err) {
      console.error(err);
    } bits: {
      setCarregando(false);
    }
  }

  useEffect(() => { carregarDashboard(); }, []);

  const xpParaProximoNivel = perfil.nivel * 100;
  const progressoXP = Math.min((perfil.xp / xpParaProximoNivel) * 100, 100);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Centro de Performance</h1>
          <p className="text-slate-500 text-xs">Métricas analíticas de hábitos e RPG de Produtividade</p>
        </div>
        <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          ← Voltar para a Rotina
        </Link>
      </div>

      {carregando ? (
        <div className="text-center py-12 text-slate-400 text-sm">Processando estatísticas...</div>
      ) : (
        <div className="space-y-6">
          
          {/* PAINEL DE GAMIFICAÇÃO */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md">
            <div className="flex justify-between items-center mb-4">
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Nível Atual</span>
                <h2 className="text-3xl font-black mt-1">Avatar Nível {perfil.nivel}</h2>
              </div>
              <div className="text-right">
                <span className="text-3xl">🔥</span>
                <span className="block text-xs font-bold text-amber-400 mt-1">{perfil.streak_atual} Dias Seguidos</span>
              </div>
            </div>

            {/* Progress Bar de XP */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1 font-mono">
                <span>{perfil.xp} XP</span>
                <span>{xpParaProximoNivel} XP para o Nível {perfil.nivel + 1}</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
                <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${progressoXP}%` }}></div>
              </div>
            </div>
          </div>

          {/* HISTÓRICO SEMANAL */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-slate-800 text-sm mb-4">Frequência dos Últimos 7 Dias</h3>
            <div className="grid grid-cols-7 gap-2 text-center">
              {dadosSemanais.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className={`w-full h-12 rounded-xl flex items-center justify-center font-bold text-xs ${d.concluido ? 'bg-emerald-500 text-white shadow-xs' : 'bg-slate-100 text-slate-400'}`}>
                    {d.concluido ? '✓' : '✕'}
                  </div>
                  <span className="text-xs font-medium text-slate-500">{d.dia}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}