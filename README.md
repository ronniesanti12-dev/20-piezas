# 20 PIEZAS

**Nadie crea solo.** Un experimento web donde cada proyecto tiene 20 plazas y cada participante puede aportar una idea a una creación colectiva.

## Ejecutar localmente

Abre `index.html` en un navegador moderno o sirve esta carpeta con una extensión como Live Server. No requiere instalar paquetes ni compilar.

## Qué incluye este prototipo

- Landing page responsive con estética experimental.
- Galería de ideas con filtros por categoría y por proyectos propios.
- Creación de proyectos públicos y privados (visibilidad local).
- Vista de detalle y progreso de 20 aportaciones.
- Una aportación por navegador y proyecto.
- Compartir mediante el menú nativo o copiar texto cuando el navegador lo permite.
- Persistencia local en `localStorage`.

## Limitaciones importantes

Esta versión es un **prototipo frontend**, no aún una plataforma multiusuario. Los proyectos y las aportaciones se guardan en el navegador de cada visitante. Dos personas en dispositivos distintos no comparten todavía los mismos datos. La privacidad de proyectos privados solo se simula localmente, y el límite de veinte se comprueba en el navegador. No hay cuentas, sincronización en tiempo real, moderación de servidor ni creación automática mediante IA. Los proyectos de ejemplo no representan actividad real.

## Estructura

```text
20-piezas/
├── index.html
├── styles.css
├── app.js
├── README.md
└── .github/workflows/pages.yml
```

## Siguiente fase: producto multiusuario

1. Crear un proyecto en Supabase y configurar Auth.
2. Crear tablas `projects`, `contributions` y `profiles`.
3. Activar Row Level Security y validar permisos públicos/privados en el servidor.
4. Garantizar en base de datos una aportación por usuario y un máximo de 20 aportaciones por proyecto.
5. Añadir Supabase Realtime para actualizar los proyectos entre dispositivos.
6. Crear una Edge Function para enviar las veinte piezas a OpenAI y generar una síntesis/creación final. La clave de OpenAI debe vivir en secretos del servidor, nunca en el JavaScript del navegador.
7. Añadir validación, límites de frecuencia, moderación y reportes antes del lanzamiento público.

## Publicación en GitHub Pages

El repositorio incluye un workflow en `.github/workflows/pages.yml` que publica el contenido de la raíz del proyecto. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente si todavía no está activada. Después, ejecuta el workflow desde **Actions** o haz un nuevo push.

La dirección prevista será `https://ronniesanti12-dev.github.io/20-piezas/`, una vez que la primera publicación termine correctamente.

Despliegue: el workflow se ejecuta automáticamente al actualizar `main`.

## Validación antes de escalar

Primero prueba el concepto con 10–20 personas reales. Mide cuántas personas empiezan un proyecto, cuántas aportan una pieza, cuántos proyectos llegan a 20 y cuántos usuarios comparten o invitan a alguien. Esa evidencia dirá si la mecánica merece convertirse en producto.

“20 PIEZAS” es un nombre de trabajo. Antes de invertir en la marca, comprueba disponibilidad de dominio, marca y perfiles sociales.
