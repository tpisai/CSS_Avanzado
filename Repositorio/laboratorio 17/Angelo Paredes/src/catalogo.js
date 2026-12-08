
export const talleres = Object.freeze([
  {
    id: 'responsivo',
    titulo: 'Diseño responsivo',
    nivel: 'Intermedio',
    duracion: '90 min',
    descripcion: 'Adaptar una interfaz a móviles, tabletas y escritorio.'
  },
  {
    id: 'componentes',
    titulo: 'Componentes reutilizables',
    nivel: 'Inicial',
    duracion: '75 min',
    descripcion: 'Construir tarjetas, navegación y patrones consistentes.'
  },
  {
    id: 'acceso',
    titulo: 'Acceso y mantenimiento',
    nivel: 'Intermedio',
    duracion: '105 min',
    descripcion: 'Mejorar el uso por teclado, el contraste y la evolución del CSS.'
  }
]);

function normalizar(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es');
}

export function filtrarTalleres(
  lista,
  consulta = '',
  nivel = 'todos'
) {
  const termino = normalizar(consulta.trim());

  return lista.filter((taller) => {
    const coincideNivel =
      nivel === 'todos' || taller.nivel === nivel;

    const contenido = normalizar(
      `${taller.titulo} ${taller.descripcion}`
    );

    return coincideNivel && contenido.includes(termino);
  });
}
