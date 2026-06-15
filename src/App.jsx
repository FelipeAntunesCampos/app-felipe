import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import Inicio from "./components/pages/Inicio";
import ListaRotinas from "./components/pages/ListaRotinas";
import NovaRotina from "./components/pages/NovaRotina";
import Dashboard from "./components/pages/Dashboard"; 
import Diario from "./components/pages/Diario";
import FinancasViagens from "./components/pages/FinancasViagens";
import Viagens from "./components/pages/Viagens"; 
import CarteiraInvestimentos from "./components/pages/CarteiraInvestimentos"; 
import IaMercado from "./components/pages/IaMercado";
import Trabalho from "./components/pages/Trabalho";

// Componente de Menu Dropdown para limpar espaço
function NavDropdown({ label, items }) {
  const [aberto, setAberto] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Fecha o menu se clicar fora dele
  useEffect(() => {
    function cliqueFora(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", cliqueFora);
    return () => document.removeEventListener("mousedown", cliqueFora);
  }, []);

  // Verifica se alguma sub-rota deste menu está ativa para pintar o botão principal
  const itemAtivo = items.some(item => location.pathname === item.to);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setAberto(!aberto)}
        className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
          itemAtivo 
            ? "bg-slate-900 text-white border border-slate-800/80 shadow-inner" 
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/30"
        }`}
      >
        {label} <span className="text-[9px] text-slate-500 transition-transform duration-200" style={{ transform: aberto ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </button>

      {aberto && (
        <div className="absolute top-11 left-0 w-48 bg-[#090d1f] border border-slate-900 rounded-xl p-1.5 shadow-2xl animate-fadeIn z-50 space-y-0.5 backdrop-blur-xl">
          {items.map((item, idx) => {
            const ativo = location.pathname === item.to;
            return (
              <Link
                key={idx}
                to={item.to}
                onClick={() => setAberto(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  ativo 
                    ? "bg-slate-950 text-indigo-400 border border-slate-900" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/40"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// NavLink simples para os botões que não são dropdown
function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 ${
        isActive 
          ? "bg-slate-900 text-white border border-slate-800/80 shadow-inner" 
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/30"
      }`}
    >
      {children}
    </Link>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#030712] text-slate-100 font-sans antialiased bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-[#030712] to-[#030712]">
        
        {/* CROSSBAR REDUZIDA PREMIUM */}
        <header className="border-b border-slate-900/80 bg-[#030712]/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
            
            {/* BRANDING LOGO */}
            <Link to="/" className="flex items-center gap-3 group transition-transform active:scale-95">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-slate-700 to-emerald-400 p-[1px] shadow-lg shadow-indigo-500/5">
                <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center font-mono font-black text-xs text-white">
                  N
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-tight text-white font-mono">NEXUS<span className="text-emerald-400">OS</span></span>
                <span className="text-[9px] text-slate-500 font-semibold tracking-widest uppercase">CORE v2.5</span>
              </div>
            </Link>
            
            {/* CENTRAL NAVIGATION - APENAS 4 ELEMENTOS LÓGICOS */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-900/80 backdrop-blur-md shadow-2xl">
              
              <NavLink to="/">📊 Core</NavLink>

              <NavDropdown 
                label="📅 Operação" 
                items={[
                  { to: "/rotinas", label: "📋 Rotinas & Hábitos" },
                  { to: "/trabalho", label: "💼 Gestão de Projetos" }
                ]} 
              />

              <NavDropdown 
                label="💵 Wealth" 
                items={[
                  { to: "/financas", label: "💰 Fluxo de Caixa" },
                  { to: "/carteira", label: "📈 Investimentos" },
                  { to: "/viagens", label: "✈️ Plano de Viagens" }
                ]} 
              />

              <NavLink to="/ia-terminal">✨ FinAI</NavLink>
            </nav>

          </div>
        </header>

        {/* CONTAINER DE CONTEÚDO */}
        <main className="max-w-6xl mx-auto py-10 px-6">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/rotinas" element={<BlankWrapper title="Rotinas"><ListaRotinas /></BlankWrapper>} />
            <Route path="/nova" element={<NovaRotina />} />
            <Route path="/analytics" element={<Dashboard />} />
            <Route path="/diario" element={<Diario />} />
            <Route path="/viagens" element={<Viagens />} />
            <Route path="/financas" element={<FinancasViagens />} />
            <Route path="/carteira" element={<CarteiraInvestimentos />} />
            <Route path="/ia-terminal" element={<IaMercado />} />
            <Route path="/trabalho" element={<Trabalho />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}

// Wrapper auxiliar simples para limpar os títulos brancos soltos das páginas de rotina
function BlankWrapper({ children }) {
  return <div className="w-full">{children}</div>;
}