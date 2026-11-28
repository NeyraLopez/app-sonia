import { listarCursos } from "../servicios/cursos.js";

//Formato de precio mexicano
const formatoMexico = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

// Menú de celular: el botón abre y cierra la lista de enlaces.
const nav = document.querySelector('nav');
const boton = document.querySelector('.menu-boton');
const menu = document.getElementById('menu');

function cambiarMenu(abrir) {
  nav.classList.toggle('menu-abierto', abrir);
  boton.setAttribute('aria-expanded', String(abrir));
  boton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
}

boton.addEventListener('click', () => {
  cambiarMenu(boton.getAttribute('aria-expanded') !== 'true');
});

// Al elegir una sección, el menú se cierra para dejar ver el contenido.
menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) cambiarMenu(false);
});

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && nav.classList.contains('menu-abierto')) {
    cambiarMenu(false);
    boton.focus();
  }
});

document.getElementById('anio').textContent = new Date().getFullYear();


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