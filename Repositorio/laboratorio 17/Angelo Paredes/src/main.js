
import './styles.css';
import { talleres, filtrarTalleres } from './catalogo.js';

const tarjetas = document.querySelector('#tarjetas');
const buscar = document.querySelector('#buscar');
const nivel = document.querySelector('#nivel');
const resultados = document.querySelector('#estado-resultados');
const confirmacion = document.querySelector('#estado-inscripcion');
const dialogo = document.querySelector('#dialogo-inscripcion');
const botonTema = document.querySelector('#alternar-tema');

let elegido = null;
let botonOrigen = null;

// Inicializar el menú móvil de Materialize.
if (window.M?.Sidenav) {
  window.M.Sidenav.init(
    document.querySelectorAll('.sidenav')
  );
} else {
  console.warn('Materialize JS no se cargó; revisa vendor/.');
}

// Crear las tarjetas de los talleres.
function crearTarjeta(taller) {

  const columna = document.createElement('article');
  columna.className = 'col s12 m6 l4';

  const tarjeta = document.createElement('div');
  tarjeta.className = 'card fl-tarjeta';

  const contenido = document.createElement('div');
  contenido.className = 'card-content';

  const titulo = document.createElement('h3');
  titulo.className = 'card-title';
  titulo.textContent = taller.titulo;

  const datos = document.createElement('p');
  datos.className = 'fl-meta';
  datos.textContent = `${taller.nivel} · ${taller.duracion}`;

  const descripcion = document.createElement('p');
  descripcion.textContent = taller.descripcion;

  const acciones = document.createElement('div');
  acciones.className = 'card-action';

  const boton = document.createElement('button');
  boton.className = 'btn';
  boton.type = 'button';
  boton.dataset.tallerId = taller.id;
  boton.textContent = 'Inscribirme (demo)';

  acciones.append(boton);
  contenido.append(titulo, datos, descripcion);
  tarjeta.append(contenido, acciones);
  columna.append(tarjeta);

  return columna;
}

// Mostrar los talleres según los filtros.
function pintarCatalogo() {

  const visibles = filtrarTalleres(
    talleres,
    buscar.value,
    nivel.value
  );

  const elementos = visibles.map(crearTarjeta);

  if (visibles.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'col s12';
    vacio.textContent =
      'No hay talleres que coincidan con los filtros.';

    elementos.push(vacio);
  }

  tarjetas.replaceChildren(...elementos);

  resultados.textContent =
    `${visibles.length} de ${talleres.length} talleres visibles.`;
}

buscar.addEventListener('input', pintarCatalogo);
nivel.addEventListener('change', pintarCatalogo);

// Abrir el diálogo de inscripción.
tarjetas.addEventListener('click', (evento) => {

  const boton = evento.target.closest(
    'button[data-taller-id]'
  );

  if (!boton) return;

  elegido = talleres.find(
    (taller) => taller.id === boton.dataset.tallerId
  );

  if (!elegido) return;

  botonOrigen = boton;

  document.querySelector('#dialogo-descripcion').textContent =
    `¿Deseas confirmar tu interés en “${elegido.titulo}”? No se enviarán datos.`;

  dialogo.returnValue = '';
  dialogo.showModal();
});

// Confirmar o cancelar la inscripción.
dialogo.addEventListener('close', () => {

  if (dialogo.returnValue === 'confirmar' && elegido) {

    confirmacion.textContent =
      `Demostración confirmada: ${elegido.titulo}.`;

    if (window.M?.toast) {
      window.M.toast({
        html: 'Confirmación de demostración: sin envío de datos.'
      });
    }
  }

  if (botonOrigen?.isConnected) {
    botonOrigen.focus();
  }

  elegido = null;
  botonOrigen = null;
});

// Alternar entre tema claro y oscuro.
botonTema.addEventListener('click', () => {

  const oscuro =
    document.documentElement.dataset.theme !== 'dark';

  document.documentElement.dataset.theme =
    oscuro ? 'dark' : 'light';

  botonTema.setAttribute('aria-pressed', String(oscuro));

  botonTema.textContent =
    oscuro ? 'Modo claro' : 'Modo oscuro';
});

pintarCatalogo();
