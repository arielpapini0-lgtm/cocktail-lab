# Pruebas de Cocktail Lab 1.0

Probado con Chromium 138 en escritorio (1440 × 900) y con emulación móvil táctil. Se sirvió desde una subcarpeta `/cocktail-lab/`, como ocurre en un sitio de proyecto en GitHub Pages.

| Categoría | Recetas verificadas |
| --- | ---: |
| Vodka | 20 |
| Gin | 15 |
| Ron | 15 |
| Whisky | 10 |
| Tequila | 10 |
| Fernet, Gancia y aperitivos | 10 |
| Licores | 10 |
| Sin alcohol | 10 |
| **Total** | **100** |

- Catálogo validado con 100 nombres, 100 combinaciones de ingredientes y 100 archivos de foto distintos. Cada ficha contiene cantidades positivas en ml, pasos, dificultad, tiempo, vaso y perfil de sabor.
- Pruebas de interacción para navegación, categorías, búsqueda sin tildes, filtros combinados, limpieza, selector aleatorio con y sin resultados, apertura y cierre de fichas y favoritos.
- Probado el inventario al marcar y desmarcar ingredientes, el orden de disponibilidad, la lista automática de faltantes, la suma de ingredientes entre recetas, la actualización de porciones, el retiro de planes y el registro de una compra en Mi bar.
- Verificadas 1.500 combinaciones de cálculo con las 100 recetas, los cuatro tamaños más la medida original y 1, 2 y 100 porciones. Se comprobó la proporción de ingredientes, el total y el límite de capacidad útil de cada vaso.
- Probadas creación, validación de cantidades, carga de foto, edición y eliminación de recetas propias, incluida la cancelación de la eliminación. Se comprobó persistencia local tras recargar.
- Sin conexión se recargó la aplicación, se recuperaron las recetas y preferencias y se abrieron los 100 archivos de imagen. Chromium no reportó errores de instalabilidad para la página de prueba.

## Alcance

No se publicó un repositorio ni se completó la instalación en un teléfono Android físico. La confirmación del menú nativo y el lanzamiento desde el ícono se pueden verificar en el teléfono después de publicar. Las imágenes son representaciones fotográficas generadas y algunas difieren en vaso, adorno o color. Las pruebas validaron el contenido y los cálculos de la app. No se prepararon físicamente los tragos ni se midió el desplazamiento de cubos reales.
