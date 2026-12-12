# Ruta Lista

Simulador para dropshippers que estima el margen de un producto y una ruta de entrega antes de despachar.

## Qué hace

Ruta Lista permite comparar productos y transportadoras con cifras de demostración, ajustar costos y supuestos de entrega, y observar cómo cambian el margen y el punto de equilibrio. También permite guardar escenarios en el navegador e importar manualmente respuestas JSON consultadas con el MCP de Dropi.

## Funciones principales

- Comparación de productos y transportadoras para una ruta.
- Cálculo de utilidad esperada, costo de intentos fallidos y tasa mínima de equilibrio.
- Simulación ilustrativa de lotes para visualizar variaciones entre escenarios.
- Bitácora local de escenarios e importación manual de datos JSON del MCP.

## Tecnologías

JavaScript · React 19 · Vite 8 · Lucide

## Desarrollo local

Requisitos: Node.js 20.19 o superior, o 22.12 o superior.

```bash
git clone <URL-del-repositorio>
cd ruta-lista
npm install
npm run dev
```

## Decisiones técnicas

- La importación MCP es manual: la autorización de ChatGPT no se comparte con esta aplicación.
- La bitácora se guarda en el navegador mediante `localStorage`; los escenarios no se envían a un servidor.

## Pruebas y alcance

Los productos, el stock, las tarifas y las tasas son datos de demostración. La tasa de entrega es un supuesto editable y la simulación no predice ventas reales ni garantiza utilidad. La aplicación no consulta Dropi directamente ni crea órdenes.

```bash
npm run lint
npm run build
```
