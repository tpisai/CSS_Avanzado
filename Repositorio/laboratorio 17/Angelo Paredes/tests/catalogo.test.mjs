
import test from 'node:test';
import assert from 'node:assert/strict';
import { talleres, filtrarTalleres } from '../src/catalogo.js';

test('conserva los tres talleres de FrameworkLab', () => {
  assert.deepEqual(
    talleres.map((t) => t.titulo),
    [
      'Diseño responsivo',
      'Componentes reutilizables',
      'Acceso y mantenimiento'
    ]
  );
});

test('busca sin distinguir tildes ni mayúsculas', () => {
  assert.equal(
    filtrarTalleres(talleres, 'DISENO').length,
    1
  );
});

test('combina búsqueda y nivel', () => {
  assert.equal(
    filtrarTalleres(talleres, 'componentes', 'Inicial').length,
    1
  );

  assert.equal(
    filtrarTalleres(talleres, 'componentes', 'Intermedio').length,
    0
  );
});

test('un término inexistente produce lista vacía', () => {
  assert.deepEqual(
    filtrarTalleres(talleres, 'criptografía'),
    []
  );
});
