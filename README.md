# Ruta Lista

Simulador para dropshippers que ayuda a estimar el margen de un producto y una ruta antes de despachar.

## Qué hace

Permite cambiar el precio de venta, el costo del producto, la publicidad, el flete y la tasa de entrega supuesta. Con esos valores calcula el margen esperado por intento, el punto de equilibrio y el costo estimado de los envíos fallidos.

## Funciones principales

- Comparación de productos y transportadoras con cifras de demostración.
- Cálculo de margen, costo de devoluciones y punto de equilibrio.
- Escenarios de impacto y una simulación ilustrativa de 260 lotes.
- Bitácora de escenarios guardada en el navegador.
- Importación manual de cifras que se consultaron con el MCP de Dropi.

## Tecnologías

React 19 · Vite 8 · JavaScript · Lucide

## Desarrollo local

Requisitos: Node.js 20.19 o superior, o 22.12 o superior.

```bash
npm install
npm run dev
```

Para revisar el código y compilar:

```bash
npm run lint
npm run build
```

## Despliegue

El proyecto está preparado para Vercel. Importa el repositorio de GitHub como un proyecto Vite; el comando de compilación es `npm run build` y la carpeta publicada es `dist`.

## Alcance y decisiones

- La aplicación es un frontend sin backend. No inicia sesión ni consulta Dropi directamente.
- La conexión con el MCP es manual: consulta Dropi desde tu asistente, copia la respuesta JSON y pégala en la aplicación. La autorización de ChatGPT no se comparte con Vercel.
- Los productos, el stock, las tarifas, los tiempos y las tasas de las transportadoras son datos de demostración. La tasa de entrega es un supuesto editable, no una predicción de Dropi.
- La simulación de lotes ilustra variabilidad alrededor de ese supuesto; no pronostica ventas ni garantiza utilidad.
- El cálculo supone que un producto fallido vuelve al inventario del proveedor. Confirma las condiciones de devolución y los cargos de tu operación.
- No se crean órdenes ni se muestran datos de compradores.


