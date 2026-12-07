import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const origen = resolve(
  'node_modules/@materializecss/materialize/dist'
);
const destino = resolve('public/vendor');

await mkdir(destino, { recursive: true });

for (const tipo of ['css', 'js']) {
  const archivo = `materialize.min.${tipo}`;

  try {
    await copyFile(
      resolve(origen, tipo, archivo),
      resolve(destino, archivo)
    );
  } catch (error) {
    throw new Error(
      `No se encontró ${archivo}. Ejecuta npm install.`,
      { cause: error }
    );
  }
}

console.log('Materialize 2.4.0 preparado como recurso local.');