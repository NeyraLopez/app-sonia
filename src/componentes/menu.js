// Menú de celular: el botón abre y cierra la lista de enlaces.
export function iniciarMenu() {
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
}
