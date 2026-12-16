# Seguimiento de metas de salud · Maipú

Tablero de consulta de las 18 metas de salud del PLADECO 2026-2030 y las 15 líneas del Plan de Salud Comunal 2027.

Sitio: https://jobmontecinos1.github.io/SEGUIMIENTO-PLADECO/

## Editar desde la página

1. En el sitio, apriete **Editar metas** y siga los pasos para crear y pegar su clave de GitHub. Se hace una vez.
2. Apriete **Actualizar** en la meta, cambie los datos y guarde.

Cada cambio queda en **Commits** y el sitio público se actualiza en unos minutos. La clave queda solo en su navegador: no la comparta ni la escriba en el repositorio. Para quitarla, apriete **Salir de edición**.

## Editar en GitHub

También puede editar `datos.js` directamente:

1. Abra `datos.js` en GitHub y apriete el lápiz (**Edit this file**).
2. Busque el código, por ejemplo `SAL-8`, y edite el texto entre comillas.
3. Cambie `corte`, al inicio del archivo, por la fecha de hoy.
4. Apriete **Commit changes** y describa el cambio, por ejemplo "SAL-8: avance de diciembre".

El sitio se actualiza en unos minutos. El historial de cambios queda en **Commits**.

| Campo | Qué se escribe |
| --- | --- |
| `avance` | Estado de avance |
| `proximo`, `fecha_proximo` | Próximo paso y su fecha (`AAAA-MM-DD`) |
| `semaforo` | `En plazo`, `En riesgo` o `Atrasada` |
| `semaforo_validado` | `true` si el equipo lo confirmó; si no, `false` |
| `etapa` | `Sin iniciar`, `En preparación`, `En ejecución` o `Completada` |
| `actualizado` | Fecha del dato (`AAAA-MM-DD`) |

"Por iniciar" se calcula solo, según `fecha_inicio`.

Este repositorio es público: no escriba nombres de personas, datos de licitaciones en curso ni notas internas.

## Archivos

- `index.html`: página, diseño y edición
- `datos.js`: contenido de las metas
- `logo.png`: logo municipal

No requiere instalación.
