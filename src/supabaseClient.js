import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Garante que o app não quebre se as variáveis não estiverem prontas, 
// mas avisa o desenvolvedor no console.
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Atenção: Variáveis de ambiente do Supabase não foram detectadas.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);