# MEMORY.md -- DimensionTres
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Rama `rediseno-playstation` con el rediseño PlayStation y la regla de stock (commit `6d98c39`). Aún sin combinar; el repo no tiene rama `dev`.
- Versión de caché actual: `ps-20261102a`. Zip para DonWeb: `despliegue-sin-stock.zip` (ignorado por git).

## Decisiones (y por qué)
- Solo se muestra lo que tiene stock, más las PlayStation (se venden por encargo). Lo pidió el responsable el 2026-11-02.
- Una sola función de filtro (`dtFiltrarProductosVisibles`) para catálogo, inicio, relacionados, buscador y bot: así no se desfasan.
- Se sube a mano a DonWeb, por eso cada tarea termina con la lista de archivos a reemplazar.

## Aprendizajes y errores a evitar
- El buscador global no filtraba y mostraba productos "Sin stock": toda lista nueva debe pasar por el filtro.
- Sin dato de stock cuenta como sin stock; si Access no manda número, el producto desaparece.

## Próximos pasos
- Revisar en el local el programa que sube Access a Supabase (PC1 y PC2).
- Migración a WooCommerce por etapas (Access sigue mandando); empezar en WordPress Stage.
- Proponer crear `dev` y combinar `rediseno-playstation` ahí tras revisar.
