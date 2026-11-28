# BugBuddy

## Título del Proyecto y Descripción General

BugBuddy es una aplicación web didáctica para personas que están comenzando a programar. Ofrece un espacio donde escribir y ejecutar JavaScript, observar los mensajes de `console.log` y ver errores de ejecución, además de herramientas para registrar y consultar el progreso de estudiantes.

La aplicación busca hacer más accesible la práctica de depuración: reúne el editor, la salida del código y mensajes claros en una interfaz sencilla. También permite guardar los registros de progreso en el navegador y exportarlos o restaurarlos mediante archivos JSON.

## Tecnologías y Librerías Utilizadas

- **HTML5:** estructura semántica, editor, formularios y tabla de progreso.
- **CSS3:** estilos, diseño adaptable a pantallas pequeñas, animaciones y componentes visuales.
- **JavaScript (JavaScript moderno, sin framework):** ejecución del código de práctica, validación de formularios, actualización de la interfaz y gestión de los registros.
- **JSON:** formato de los datos iniciales y de los respaldos exportados e importados.
- **Web Storage API (`localStorage`):** persistencia del progreso en el navegador actual.
- **File API (`FileReader`, `Blob` y `URL`):** lectura de respaldos JSON y descarga de datos.
- **Python (opcional):** puede usarse únicamente para iniciar un servidor web local. No forma parte de la aplicación ni es una dependencia de ejecución.

No se utilizan Pandas, frameworks de JavaScript, gestores de paquetes ni librerías externas.

## Entidades almacenadas y estructura de los datos

BugBuddy mantiene una entidad principal, **estudiante**, dentro de un arreglo `students`. Cada registro contiene:

- `id`: identificador numérico generado al registrar al estudiante.
- `name` y `email`: nombre y correo para identificar y mostrar el registro.
- `level`: nivel de programación (`principiante`, `intermedio` o `avanzado`).
- `exercises`: récord personal de ejercicios completados, entre 0 y 100.
- `course`: curso o tema en progreso; si no se indica, se guarda como `No especificado`.
- `registeredAt`: fecha y hora de registro en formato ISO 8601.
- `status`: etapa de práctica derivada del número de ejercicios: menos de cinco corresponde a los primeros pasos y cinco o más, a estar en práctica.

El arreglo se guarda junto a un objeto `metadata`, con `created`, `lastUpdated` y `version`. Estos campos identifican la fecha asociada al archivo o guardado, su actualización más reciente y la versión del formato, respectivamente. El JSON inicial de [data.json](./data.json) sigue esta estructura.

### Razones técnicas de la estructura adoptada

- **Arreglo de objetos:** modela directamente la colección de estudiantes que la interfaz lista, cuenta y actualiza; no hace falta una base de datos relacional para el alcance actual.
- **JSON:** es legible, nativo en JavaScript y permite cargar los datos iniciales, guardarlos y transferir respaldos sin dependencias adicionales.
- **Separación entre registros y metadatos:** `students` contiene información de la aplicación y `metadata` describe el archivo y su formato, lo que facilita mantener y evolucionar los datos.
- **Persistencia local con respaldo estático:** `data.json` sirve como semilla inicial; después, `localStorage` conserva los cambios en el navegador actual. La exportación e importación JSON permite trasladar datos manualmente entre navegadores.
- **Cálculo de estadísticas en la interfaz:** el total, el número de estudiantes en práctica y el promedio se obtienen de `students`, evitando guardar valores redundantes que podrían quedar desactualizados.

El código escrito en el laboratorio de depuración y los resultados de su ejecución no forman parte de estos registros ni se guardan en esta estructura.

## Estructura del Repositorio

- `index.html`: página principal y estructura de las secciones de depuración, progreso y registro.
- `styles.css`: estilos, paleta de colores, componentes y reglas de diseño adaptable.
- `app.js`: lógica de la aplicación; inicialización, registro y validación de estudiantes, estadísticas, editor de práctica, persistencia y respaldos.
- `data.json`: datos iniciales en formato JSON. Se consulta cuando todavía no hay datos guardados en `localStorage`.
- `Png-Icon-Logo.jpeg`: icono de BugBuddy utilizado como favicon.
- `Png-Mascot-And-Name.jpeg`: imagen de la mascota que aparece en el encabezado.
- `bugbuddy-introduction-mascot.png`: imagen de la mascota que acompaña la presentación de BugBuddy.
- `.vscode/launch.json`: configuración opcional de lanzamiento para Visual Studio Code.
- `README.md`: guía del proyecto, instalación y uso.

## Instrucciones de Instalación y Configuración

### Ejecutar en una estación de trabajo local

La aplicación no requiere instalación de dependencias. Como `app.js` carga `data.json` mediante `fetch`, hay que abrir el proyecto desde un servidor HTTP local; abrir `index.html` directamente como `file://` puede impedir la carga de los datos.

1. Descarga o clona el repositorio y abre la carpeta del proyecto en Visual Studio Code.
2. Inicia un servidor local con una de estas opciones:

   **Opción A: Live Server**

   - Instala la extensión **Live Server** en Visual Studio Code si aún no está instalada.
   - Abre `index.html`, haz clic derecho y selecciona **Open with Live Server**.
   - El navegador abrirá una dirección local, normalmente `http://127.0.0.1:5500`.

   **Opción B: Python**

   - Abre una terminal en la carpeta raíz del proyecto.
   - En Windows, ejecuta:

     ```powershell
     py -m http.server 8000
     ```

   - En macOS o Linux, ejecuta:

     ```bash
     python3 -m http.server 8000
     ```

   - Abre `http://localhost:8000` en el navegador.
   - Mantén abierta la terminal mientras uses la aplicación. Para detener el servidor, pulsa `Ctrl+C`.

3. Usa una versión actualizada de Chrome, Edge o Firefox.

### Publicar en la nube

BugBuddy es una aplicación estática y puede alojarse en un servicio compatible con HTML, CSS y JavaScript estáticos, como GitHub Pages, Netlify o Cloudflare Pages.

1. Publica los archivos del proyecto en un repositorio o servicio de alojamiento estático.
2. Configura la publicación para que la carpeta raíz del proyecto sea la raíz del sitio y `index.html` sea la página de entrada.
3. En GitHub Pages, por ejemplo, abre la configuración **Settings → Pages**, elige la rama y la carpeta que contienen los archivos del proyecto y guarda la configuración.
4. Abre la URL HTTPS asignada por el proveedor. Comprueba que `index.html`, `app.js`, `styles.css`, `data.json` y las imágenes estén publicados conservando sus rutas relativas.

El progreso se guarda en `localStorage` del navegador y del origen web actual. No hay cuentas ni sincronización automática entre navegadores o dispositivos; `data.json` es un archivo inicial estático y la aplicación no lo modifica en el servidor. Para transferir progreso manualmente a otro navegador del mismo dispositivo, descarga el respaldo JSON y selecciónalo allí con **Restaurar desde JSON**. La restauración reemplaza los registros guardados en el navegador de destino. El respaldo puede contener nombres y correos, así que guárdalo en una ubicación privada.

## Guía Rápida de Uso

1. Abre BugBuddy desde el servidor local o la URL publicada.
2. En **Laboratorio de depuración**, escribe JavaScript en el editor. Pulsa **Probar mi código** para ejecutar el contenido y consultar los mensajes o errores en el área de resultados. Cuando el navegador proporciona esa información, los errores incluyen la línea y columna, un marcador bajo el sitio señalado y una recomendación breve. Para comenzar de nuevo, pulsa **Vaciar editor**.
3. En **Añadir estudiante al seguimiento**, completa el nombre, correo, nivel y **récord personal de ejercicios completados**; el curso o tema es opcional. Este dato permite que el estudiante o iniciado registre cuántos ejercicios ha realizado hasta hoy como referencia personal de su progreso. Pulsa **Guardar progreso del estudiante**. La aplicación valida los campos y clasifica el estado como **Primeros pasos** si tiene menos de cinco ejercicios, o **En práctica** a partir de cinco.
4. Consulta los registros y las estadísticas en **Progreso de estudiantes**. Usa **Quitar registro** para eliminar un estudiante.
5. Para respaldar o transferir el progreso, usa **Descargar respaldo JSON** y luego **Restaurar desde JSON** en el navegador de destino. **Borrar registros** elimina el progreso almacenado localmente y no se puede deshacer.

> **Precaución:** el editor ejecuta el JavaScript que se escribe en la página. Utilízalo con código propio o de confianza y no pegues código de fuentes desconocidas.
