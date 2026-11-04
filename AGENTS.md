# AGENTS.md -- DimensionTres
Tienda online de DimensionTres (hardware, gaming y servicio técnico, Villa María, Córdoba) en https://dimensiontres.com. Objetivo: vender del local y de Invid con precios y stock al día.

## Stack y estructura
- HTML, CSS y JavaScript sin framework; Tailwind compilado en `tailwind.generated.css` (config en `tailwind.config.js`).
- Supabase para catálogo, cuentas y pedidos (`supabase-client.js`, `config.js`). Pagos con Mercado Pago.
- `cart.js`: carrito y reglas de qué producto se muestra. `search-global.js` y `search-ranking.js`: buscador y bot (`bot.js`).
- `playstation.css` y `playstation.js`: rediseño con la paleta PlayStation.
- Access (en el PC del local) manda el stock; ese código no está en este repo.

## Comandos
- No hay `package.json` ni tests. Para probar, abrir las páginas en el navegador.
- Comprobar sintaxis de un script: `node --check archivo.js`.

## Convenciones
- Todo en español: commits, comentarios, interfaz y textos. Commits sin `Co-Authored-By` ni firmas.
- Estilos y scripts se cargan con `?v=ps-AAAAMMDDx` en cada HTML.

## Reglas de dominio / trampas conocidas
- Solo se muestra lo que tiene stock (disponible o bajo) más las consolas PlayStation. Stock 0 o sin dato se esconde.
- La regla vive en `dtFiltrarProductosVisibles` (`cart.js`). Toda lista nueva de productos debe pasar por ella.
- Si el local tiene stock de un producto, se esconde el mismo producto de Invid.
- Las fichas con link directo se abren aunque no haya stock.
- Invid: dólar 1570, margen 30 %, mínimo $30.000.

## Forma de trabajar
- Cambios pequeños y enfocados. Tareas grandes o refactors: plan antes de código.
- Al terminar, resumir qué cambió y qué decisiones revisar.

## Memoria
- Al empezar, lee `MEMORY.md`. Al terminar una tarea, actualízalo (estado, decisiones con su porqué, errores a evitar).
- Máximo ~50 líneas. Si algo pasa a ser regla permanente, proponer moverlo aquí.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Límites
- Siempre: actualizar `MEMORY.md` al terminar; al terminar, listar los archivos a subir a DonWeb.
- Pregunta antes: dependencias nuevas, archivos nuevos, cambios en el formato de datos guardados.
- Nunca: push ni combinar en `main` sin que lo pida el responsable; subir `.env` ni claves.

## Despliegue
- Se sube a mano a DonWeb. Armar un zip solo con los archivos cambiados y subir el número `?v=` de los HTML.

## Verificación
- Revisar en el navegador (MCP de Chrome DevTools), incluida la vista móvil de 375 px.
