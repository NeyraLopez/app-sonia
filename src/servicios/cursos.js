import { supabase } from '../supabase.js';

export async function listarCursos(){

    const {data, error} = await supabase.from('cursos').select('nombre, descripcion, precio, slug');

    if(error){
        //console.error('No se obtuvieron los cursos', error.message);
        throw error;
    }

    return data;
}
