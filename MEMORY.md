# MEMORY.md -- DimensionTres
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Rediseño PlayStation y regla de stock ya combinados en `dev` (commit `1378ef5`). `main` sigue sin esos cambios y no se subió nada con push.
- Versión de caché: `ps-20261102a`, y `cart.js` en `ps-20261111a`. Zip para DonWeb: `despliegue-sin-stock.zip` (ignorado por git).

## Decisiones (y por qué)
- Solo se muestra lo que tiene stock, más las PlayStation (se venden por encargo). Lo pidió el responsable el 2026-11-02.
- Una sola función de filtro (`dtFiltrarProductosVisibles`) para catálogo, inicio, relacionados, buscador y bot: así no se desfasan.
- Se sube a mano a DonWeb, por eso cada tarea termina con la lista de archivos a reemplazar.

- Local e Invid con el mismo producto: se muestra el de precio más alto y se esconde el más barato (empate: el del local). Lo pidió el responsable el 2026-11-11. Regla en `dtFiltrarProductosVisibles` (`cart.js`).

## Aprendizajes y errores a evitar
- El buscador global no filtraba y mostraba productos "Sin stock": toda lista nueva debe pasar por el filtro.
- Sin dato de stock cuenta como sin stock; si Access no manda número, el producto desaparece.
- Fotos de Invid rotas (2026-11-05): `catalogo_invid_producto` devuelve `imagen_url` sin la barra ("www.invidcomputers.comimages/..."). Se repara en `normalizeRemoteImageUrl` (`supabase-client.js`, versión `fotos-invid-20261105`); el origen del error está en el programa de sincronización del local (PC2) y sigue sin corregir.

## Próximos pasos
- Revisar en el local el programa que sube Access a Supabase (PC1 y PC2).
- Migración a WooCommerce por etapas (Access sigue mandando); empezar en WordPress Stage.
- Subir a DonWeb lo de `dev` (zip `despliegue-sin-stock.zip` cubre solo parte) y después pasar a `main` cuando el responsable lo pida.
- Borrar la rama `rediseno-playstation` si ya no se necesita.
