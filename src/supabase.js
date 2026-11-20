// Conexión única con Supabase. Las páginas no la importan directo:
// la usan los archivos de src/servicios/ (ver docs/estructura-carpetas.md).
// La URL y la clave publishable son públicas: lo que protege los datos es RLS.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const clavePublica = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !clavePublica) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env');
}

export const supabase = createClient(url, clavePublica);
