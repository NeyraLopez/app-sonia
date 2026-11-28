import { listarCursos } from "../servicios/cursos.js";
import { iniciarMenu } from "../componentes/menu.js";

//Formato de precio mexicano
const formatoMexico = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

document.getElementById('anio').textContent = new Date().getFullYear();


iniciarMenu();

//Ver cursos
async function mostrarCursos(){
  const mensaje = document.querySelector('.mensaje-cursos');

  try{
    const cursos = await listarCursos();

    const contenedor = document.getElementById('lista-cursos');
    const plantillaCurso = document.getElementById('plantilla-curso');

    if(cursos.length === 0){
      mensaje.textContent = 'Sin cursos disponibles';
      return;
    }

    contenedor.replaceChildren();

    cursos.forEach(curso =>{
      const tarjeta = plantillaCurso.content.cloneNode(true);
      const nombre = tarjeta.querySelector('h3');
      const descripcion = tarjeta.querySelector('p');
      const precio = tarjeta.querySelector('.precio');
      const enlace = tarjeta.querySelector('.boton-principal');

      nombre.textContent = curso.nombre;
      descripcion.textContent = curso.descripcion;
      precio.textContent = formatoMexico.format(curso.precio);
      enlace.setAttribute('href', `curso.html?c=${encodeURIComponent(curso.slug)}`);

      contenedor.appendChild(tarjeta);
    });

  }
  catch(error){
    console.error('No se pudieron cargar los cursos', error.message);
    mensaje.textContent = 'No pudimos cargar los cursos. Intenta más tarde';
  }

}

mostrarCursos();
