# Cocktail Lab 1.0

**Buenos tragos. Buena junta.** Recetario para preparar en casa. 100 recetas, imágenes incluidas, sin cuentas, anuncios ni suscripciones.

## Publicar gratis desde GitHub

1. Descomprimí el ZIP. En GitHub, creá un repositorio **público** llamado `cocktail-lab`. Lo podés hacer con tu cuenta gratuita.
2. Subí **el contenido** descomprimido al repositorio, respetando la carpeta `img`. `index.html`, `manifest.webmanifest` y `sw.js` tienen que quedar en la raíz. Desde la web, podés arrastrar archivos y la carpeta `img` a **Add file → Upload files**, y confirmar con **Commit changes**. Incluí `.nojekyll` si tu equipo muestra archivos ocultos. Si no aparece, podés crear ese archivo vacío desde **Add file → Create new file**.
3. Entrá en **Settings → Pages**. En **Source**, elegí **Deploy from a branch**. Seleccioná **main** y **/(root)**, y guardá con **Save**.
4. Cuando termine el despliegue, abrí la dirección que aparece en **Settings → Pages**. Si usaste el nombre anterior, suele ser `https://TU-USUARIO.github.io/cocktail-lab/`. Usá HTTPS.

[Documentación oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Instalar en Android

1. Abrí la dirección publicada en **Chrome**, en una pestaña normal.
2. Tocá **Instalar** en Cocktail Lab o abrí el menú **⋮** de Chrome y elegí **Instalar y crear acceso directo → Instalar** o **Agregar a pantalla principal → Instalar**. El nombre puede variar según la versión de Chrome.
3. Esperá a que aparezca «Listo para usar sin internet» al pie de la pantalla. Después podés abrir la app desde su ícono. Para probarlo, activá el modo avión y volvé a abrirla.
4. El ZIP sirve para publicar los archivos. Para una prueba local desde la carpeta, podés usar `py -m http.server 8000` en Windows con Python y visitar `http://localhost:8000/` en esa misma PC.

[Ayuda de Chrome sobre aplicaciones web](https://support.google.com/chrome/answer/9658361?hl=es-419&co=GENIE.Platform%3DAndroid)

## Usar la app

- **Tragos**. Buscá por nombre, bebida o ingrediente, con o sin tilde. Combiná bebida, sabor y dificultad. **Sorprendeme** elige un trago del resultado actual.
- **Favoritos**. Tocá el corazón de una ficha para guardarla o quitarla.
- **Mi bar**. Marcá lo que tenés. Los tragos con coincidencias se ordenan por proporción de ingredientes disponibles. Los que podés preparar aparecen primero.
- **Compras**. Abrí un trago, ajustá porciones y tamaño, y agregalo a compras. La app suma los mililitros de cada ingrediente faltante entre los tragos planeados. Si marcás un ingrediente como comprado, entra a Mi bar. Podés volver a abrir un trago planeado para actualizar las cantidades o quitarlo de la lista.
- **Recetas propias**. Tocá **Crear receta**, cargá ingredientes y pasos línea por línea, y agregá una foto si querés. Abrí la ficha guardada para editarla o eliminarla.
- **Medidas**. La receta original muestra sus propias cantidades. Con 350, 500, 750 o 1000 ml, la app deja 5% de margen y reserva un porcentaje de espacio para hielo según la técnica de cada receta. Escala las cantidades en la misma proporción. El resumen indica el líquido por vaso y la lista muestra los ml para toda la tanda. Las medidas se redondean a dos decimales al mostrarse. El tamaño de los cubos y la dilución en la coctelera, el vaso mezclador o la licuadora pueden cambiar el rendimiento real. Los vasos grandes representan varias medidas de una receta original. Para servir medidas originales, elegí **Receta original** y ajustá porciones.
- **Preparaciones caseras**. Para el almíbar simple, disolvé una parte de azúcar en una parte de agua caliente y dejalo enfriar. Para las infusiones, usá menta o romero en agua caliente, colá y enfriá. Podés hacer puré procesando fruta y medirlo en una jarrita. Si no conseguís lima, podés usar limón y ajustar el dulzor. Para los jugos de arándanos y pomelo sirven versiones de supermercado. El hielo y los bordes opcionales de sal o azúcar son auxiliares de preparación y no entran al cálculo en ml.

## Datos, imágenes y futuras versiones

Los favoritos, ingredientes, compras y recetas propias quedan en el navegador del dispositivo. Borrar los datos del sitio elimina esas preferencias. El inventario de **Mi bar** indica presencia de ingredientes y funciona sin anotar cantidades. Las imágenes de catálogo son representaciones fotográficas generadas. El vaso, el adorno o el tono de algunas imágenes pueden diferir de la receta.

El catálogo vive en `recipes.json` con identificadores estables. `model.js` concentra cálculos y compras. `store.js` administra datos locales versionados. `main.js` conecta la interfaz con esos módulos. Costos, stock cuantitativo y ventas pueden incorporarse después como módulos propios usando los identificadores de recetas y las claves normalizadas de ingredientes. Al actualizar la app publicada, incrementá la versión de caché en `sw.js` para que el navegador descargue los archivos nuevos.
