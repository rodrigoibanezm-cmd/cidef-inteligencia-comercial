# PROYECCIONES POWER BI — Especificación para LLM

Estado: diseño funcional y analítico aprobado conceptualmente; implementación pendiente. «Power BI» designa el patrón de exploración visual, no una obligación de utilizar Microsoft Power BI.

## 1. Objetivo y alcance

Transformar el front de proyecciones de CIDEF en un monitor diario de evolución comercial, diagnóstico y pronóstico de cierre. Alcance inicial: tiendas propias, con navegación compañía → sucursal → vendedor y filtros de marca, familia y modelo. Mantener el proceso actual de captura y seguimiento de proyecciones; no sustituirlo ni modificar sus reglas por razones visuales. Mantener la última tabla consolidada del front actual como capacidad obligatoria; auditar sus columnas, totales, filtros y acciones antes de rediseñarla.

Preguntas obligatorias: ¿cuánto se ha facturado?, ¿cuánto se ha vendido incluyendo ENF?, ¿cómo vamos respecto al ritmo intrames?, ¿qué sucursal o vendedor mejora o se deteriora?, ¿por qué?, ¿cuánto esperamos facturar al cierre?, ¿qué riesgos u oportunidades requieren atención hoy?

## 2. Referencia visual y manual de diseño

Fuente de diseño: `Dashboard · Ventas de vehículos nuevos en Chile (Copy).html`, aportado por el usuario. Reutilizar su lenguaje visual y patrón de interacción, no su cubo estático de datos de mercado ni sus reglas de negocio. La referencia usa tarjetas compactas, barra de filtros, pestañas, KPI, SVG, donuts, rankings, tablas y hallazgos; adapta la distribución a escritorio y móvil.

### 2.1 Tokens visuales de referencia

| Token | Claro | Oscuro explícito |
|---|---|---|
| Fondo | #f5f5f7 | #1c1c1e |
| Tarjeta | #ffffff | #2c2c2e |
| Texto | #1d1d1f | #f5f5f7 |
| Secundario | #6e6e73 | #98989d |
| Control neutro | #e8e8ed | #3a3a3c |
| Azul principal | #007aff | #0a84ff |
| Gris comparativo | #c7c7cc | #636366 |
| Verde favorable | #248a3d | #30d158 |
| Rojo desfavorable | #d70015 | #ff453a |
| Naranjo selección | #ff9500 | #ff9f0a |
| Borde | rgba(0,0,0,.09) | rgba(255,255,255,.1) |

Tipografía: -apple-system, BlinkMacSystemFont, SF Pro Text/Display, Inter, Helvetica Neue, Arial, sans-serif. Números tabulares. Título escritorio 17px, títulos de tarjetas 13px, subtítulos 10.5–11px, tablas 11–13px, KPI 20–22px. Peso moderado, sin mayúsculas decorativas. Bordes finos de 0.5–1px; radio tarjetas 12px, controles 7–9px; sombras discretas (referencia clara: `0 1px 2px rgba(0,0,0,.04), 0 6px 18px rgba(0,0,0,.05)`). Apariencia macOS limpia y sobria. Usar color para comunicar, no decorar; mantener leyendas y señales textuales además del color.

### 2.2 Densidad y distribución

- Escritorio: referencia desde 1200px de ancho y 620px de alto; márgenes exteriores 10–14px, separación de paneles 8px, relleno interior 8–12px. Usar ancho disponible sin estirar artificialmente las columnas ni crear espacios muertos.
- Priorizar una vista general en una pantalla de escritorio; si la matriz completa requiere desplazamiento, permitir scroll vertical de la página o panel, sin recortar sucursales ni esconder información. No reducir tipografía hasta hacerla ilegible.
- Pantalla inicial: encabezado compacto con filtros y corte de datos; fila de KPI; gráfico central dominante junto a composición/participación; debajo, gráficos diagnósticos y hallazgos; matriz de todas las sucursales en la zona inferior, siempre disponible.
- Adaptación móvil: columnas apiladas; controles táctiles; tabla con desplazamiento horizontal y primera columna fija cuando corresponda. No eliminar indicadores por tamaño de pantalla.
- Sin grandes banners, iconografía decorativa, tarjetas vacías, degradados llamativos, bordes gruesos ni títulos gigantes. Evitar superposición, saltos de alineación, etiquetas cortadas y excesivo aire entre nombre de sucursal y datos.

### 2.3 Componentes e interacción

KPI superiores: facturado, vendido, cierre estimado (rango), ritmo vs esperado; ENF visible como componente del vendido. Mostrar corte y referencia de comparación. Gráfico central: acumulado diario real (facturado y vendido distinguibles), curva histórica esperada y rango de cierre; marcar corte N-1 y diferenciar observado de pronóstico. Selector diario/acumulado y variable de análisis. Donuts para composición facturado/ENF, mix marca/modelo o participación comercial; indicar denominador, valores y porcentajes. Barras horizontales para rankings y variaciones con etiquetas legibles. Gráficos complementarios para flujo, conversiones, deterioro y participación. Tooltips con definición, unidad, período y fuente. No usar gráficos 3D ni múltiples ejes incompatibles.

## 3. Exploración multidimensional

Estado global único: período comercial, fecha de corte, sucursal(es), vendedor(es), marca(s), familia/modelo(s), métrica, granularidad y referencia histórica. Filtros multiselección, limpiar filtros, resumen visible de selección. Al seleccionar un elemento de gráfico/ranking, actualizar en forma coherente los demás componentes. El usuario puede navegar sin abrir una pantalla por tienda.

Una dimensión no debe ocultar su contexto: en una comparación por sucursal, mantener el universo de sucursales y resaltar la seleccionada; un donut de mix conserva su denominador pertinente. Documentar excepciones de filtro explícitamente (como hace el HTML de referencia para segmentos, región y ranking). Los filtros locales no cambian silenciosamente el estado global. Mantener disponibles las tres modalidades: exploración libre, matriz consolidada y exploración guiada.

## 4. Matriz consolidada obligatoria

Todas las sucursales en filas, visibles en el mismo contexto, con total compañía y vendedores desplegables dentro de cada sucursal. No exigir abrir sucursales individualmente para ver cifras. Primera columna fija; encabezado fijo cuando hay scroll; orden por cualquier métrica; selección de columnas y vistas rápidas; alineación numérica constante, incluso con datos faltantes. Mantener totales y universo de comparación; indicar si un filtro limita el universo.

Vistas iniciales propuestas (no reemplazan columnas vigentes sin auditoría):

- Ventas: facturado, NC/ventas netas si aplica, ENF, vendido, esperado al corte, brecha, ritmo.
- Flujo: cotizaciones, solicitudes, NV, NV con abono, precursados, cursados, conversiones.
- Proyección: vendido, LPE, proyección declarada, cierre estimado inferior/central/superior, evolución del pronóstico, tendencia.

Permitir elegir columnas adicionales y ordenar por brecha, riesgo o impacto. Diferenciar pronóstico estadístico de proyección ingresada por supervisores. Preservar el flujo operativo PROYECCIÓN → LPE → ENF → FACTURADO y sus validaciones existentes; no duplicar vehículos entre estados.

## 5. Contratos de datos y semántica

Usar fuentes certificadas P1 para hechos cuando exista contrato aplicable, P2 para transformaciones deterministas y P3 para trazabilidad; RAW solo para diagnóstico o investigación explícitamente identificada como no certificada. Reutilizar snapshots y capacidades existentes. No consultar sistemas o calcular cifras distintas en el navegador para cada gráfico. El front consume datos preparados con corte, versión, fuente y cobertura. No introducir cambios en P1/P2/RAW o en la infraestructura como parte del rediseño visual.

| Variable | Semántica requerida |
|---|---|
| Facturado | VIN/unidades facturadas según contrato SALES y período comercial; mostrar NC por separado cuando corresponda. |
| ENF | Unidades enviadas pendientes de facturar al corte; excluir facturadas y anuladas. |
| Vendido | Facturado + ENF, sin doble conteo; aclarar base bruta/neta y tratamiento de NC antes de publicar. |
| LPE | Listo para enviar, separado de vendido. |
| Proyección declarada | Compromiso/estimación operativa existente; no equivale a venta. |
| NV | Notas de venta válidas, identificar nuevas y abiertas; diferenciar con/sin abono. |
| FORUM | Cotizaciones, solicitudes, precursados, cursados; respetar definición y grano certificado de cada métrica. |
| RVM | Contexto externo opcional para separar deterioro propio de mercado; no mezclar registros de matriculación con facturación. |

Respetar mes comercial y corte N-1 según contratos existentes, no asumir calendario civil idéntico. Mostrar última actualización por fuente cuando difieran. Cero significa ausencia confirmada de actividad; null significa no disponible. No transformar faltantes en cero ni mostrar períodos futuros como observados. Conservar identificadores canónicos de sucursal, vendedor, modelo y marca. No inventar asignaciones ni distribuir unidades sin evidencia.

## 6. Investigación previa: correlación y capacidad predictiva

Objetivo primario: predecir facturación al cierre y detectar deterioro antes de que aparezca en la facturación. Objetivo secundario: explicar embudos y cuellos de botella. No dar por probada ninguna correlación ni fijar pesos antes de medir.

### 6.1 Cruces candidatos

| Predictor | Resultado a estudiar |
|---|---|
| Cotizaciones FORUM | Solicitudes, NV, facturación posterior |
| Solicitudes / precursados | Cursados y facturación posterior |
| Cursados | Facturados vinculados y pendientes; distinguir evidencia posterior a la venta |
| NV y NV con abono | LPE, ENF y facturación dentro del mes |
| ENF | Facturación futura y demora de conversión |
| Ritmo de ventas 3/7 días | Facturación restante y cierre |
| Mix marca/modelo | Cambios de conversión y volumen |
| RVM comparable | Variación relativa de tienda/compañía/mercado |

Cruzar por claves confiables cuando existan (NV, VIN, operación, identificador financiero); auditar unicidad, cobertura y cardinalidad. No asumir que todo cliente pasa por FORUM: separar contado, otras financieras y financiamiento FORUM. Distinguir conversiones de cohortes de simples cocientes de volúmenes simultáneos. Separar flujos diarios (nuevas operaciones) de stocks al corte (pendientes). Medir desfases candidatos 0/3/7/14/21 días, y distribución real de tiempos de conversión; ajustar después de observar evidencia.

### 6.2 Backtesting

Construir serie diaria histórica, inicialmente seis meses cerrados móviles; ampliar si la muestra lo requiere. Reconstruir cortes 5/10/15/20/25 y, si hay datos, todos los días. Para cada corte, utilizar únicamente información disponible entonces, incluidos estados históricos ENF/NV/FORUM. Si no hay snapshots históricos, informar qué no es reconstruible; no usar estados actuales para simular el pasado.

Comparar calendario, días hábiles/comerciales, fines de semana y concentración de fin de mes. Medir relación sobre volúmenes comparables y variaciones respecto de su patrón, no solo acumulados crecientes (correlación espuria). Controlar tamaño de sucursal, mix y estacionalidad. Separar entrenamiento y validación temporal; usar meses anteriores a cada corte de validación. Evaluar capacidad incremental respecto a modelos simples; no confundir asociación con causalidad.

Modelos candidatos, en orden: (A) curva intrames histórica; (B) curva + ritmo reciente; (C) B + señales de flujo; (D) C + contexto mercado si aporta. Medir error absoluto en unidades, WAPE cuando el denominador lo permite, sesgo, cobertura y amplitud del rango, por día de corte y sucursal. Para alertas medir precisión, anticipación y falsos positivos. Elegir el modelo más simple que mejore fuera de muestra. No presentar rangos calibrados si no hay evidencia suficiente.

## 7. Ritmo, deterioro y cierre estimado

Curva intrames: por sucursal y segmento relevante, estimar el peso acumulado histórico de cada día comercial respecto al cierre mensual. No dividir linealmente por días transcurridos. Usar peso semanal como agregado de visualización, no como sustituto obligatorio del análisis diario. Comparar el acumulado real con un esperado en unidades estimado independientemente del resultado futuro del mes actual. Índice base candidato = 100 × observado / esperado; si esperado es cero, no calcular. Las comparaciones deben utilizar la misma métrica (facturado vs facturado; vendido vs vendido cuando exista historial). Velocidad reciente: últimos 3 y 7 días vs ritmo histórico equivalente.

Deterioro: evaluar brecha acumulada, cambio de ritmo y calidad/volumen del flujo; contrastar con comportamiento propio y compañía. Contexto RVM cuando comparable. Investigar un índice combinado intra tienda/intra compañía/RVM, calibrado y sin duplicar señales correlacionadas. No imponer ponderaciones arbitrarias. Diferenciar rezago actual de riesgo futuro, y aceleración de una tienda rezagada de buen nivel con desaceleración.

Pronóstico: estimar cierre inferior/central/superior por sucursal y filtros soportados; basar rangos en errores observados fuera de muestra, con cobertura nominal explícita cuando se calibre. Mantener piso de facturación observada bajo la misma definición (salvo ajustes/NC posteriores). No sumar de manera ingenua extremos de rangos individuales para calcular incertidumbre total; reconciliar totales centrales y estimar rango agregado. Mostrar evolución del pronóstico por corte, confianza/limitaciones y versión. En vendedores o modelos con poco volumen, usar referencia agregada identificada o no emitir pronóstico.

## 8. Hallazgos del día y vistas inteligentes

Detectar automáticamente hasta 3–5 hallazgos relevantes por corte, positivos y negativos. No rellenar con alertas triviales cuando no exista evidencia. Clasificar por magnitud de desviación, impacto esperado en unidades, persistencia, capacidad de anticipación y suficiencia de evidencia. Calibrar criterios y umbrales retrospectivamente. Evitar repetición del mismo problema en varias alertas; agrupar causas relacionadas sin afirmar causalidad no probada.

Casos candidatos: caída anticipada de NV/cotizaciones; deterioro de conversión; acumulación ENF; aceleración marca/modelo en una sucursal; recuperación probable pese a baja facturación; concentración del riesgo en sucursales o vendedores; desacople entre ritmo propio y mercado. Mostrar números reales, comparador, corte y explicación verificable.

Contrato conceptual de hallazgo (no API existente):

```json
{
  "id": "stable-finding-id",
  "cutoff": "YYYY-MM-DD",
  "title": "Descripción breve",
  "direction": "risk|opportunity|operational",
  "scope": {},
  "evidence": [],
  "estimated_impact_units": null,
  "confidence": null,
  "view_state": {
    "filters": {},
    "period": {},
    "primary_metric": "metric_id",
    "comparison": "comparison_id",
    "granularity": "day",
    "secondary_metrics": [],
    "matrix_columns": [],
    "matrix_sort": {},
    "highlight_entities": []
  }
}
```

Al pulsar un hallazgo, aplicar todo `view_state` en una sola operación: filtros, rango temporal, gráfico central, gráficos secundarios, matriz y resaltados. No navegar a una página aislada ni perder contexto. Permitir modificar filtros manualmente y volver al estado general. Mostrar estado activo y razón del hallazgo. El LLM puede redactar explicaciones a partir de evidencia calculada; no inventar cifras, rankings o causas. Preferir detección y cálculos deterministas para señales simples; no exigir LLM para renderizar o actualizar indicadores.

## 9. Secuencia de trabajo y restricciones

1. Diagnóstico independiente: identificar front vigente, repositorio/rama, leer AGENTS.md, inventariar tabla consolidada, fuentes, cortes históricos y claves de enlace. No modificar código.
2. Investigación: medir correlaciones/desfases, conversión y calidad; realizar backtesting y seleccionar variables. Entregar resultados reproducibles y bloqueos.
3. Definir contratos analíticos y visuales finales a partir de evidencia; separar decisiones pendientes de reglas aprobadas.
4. Implementar gradualmente reutilizando front, componentes y snapshots existentes. Una modificación funcional por ejecución, máximo dos archivos salvo autorización expresa, pruebas mínimas necesarias; no ampliar alcance ni alterar procesos funcionales no relacionados.
5. Validar y desplegar como tareas independientes. Prohibido desplegar automáticamente sin autorización específica. No crear ramas/PR innecesarios ni hardcodear cifras o excepciones comerciales.

## 10. Criterios de aceptación

- Comparación visual con referencia: estética macOS, densidad alta, buena legibilidad, alineación y uso eficiente del espacio; modo claro/oscuro y adaptación móvil.
- Matriz conserva funcionalidad vigente y permite ver todas las sucursales simultáneamente con desglose de vendedores, totales y columnas configurables.
- KPI, gráficos y matriz concuerdan para igual corte/universo; excepciones de filtro visibles; selección cruzada coherente y reversible.
- Un clic en hallazgo configura la vista analítica completa; cada hallazgo posee evidencia reproducible.
- Facturado, ENF, vendido y etapas comerciales no presentan doble conteo; faltantes se muestran como tales.
- Pronóstico y alertas validados temporalmente, con errores, cobertura y limitaciones documentados; no confundir proyección declarada con pronóstico.
- No hay modificación de producción, repositorios o reglas de negocio fuera del alcance autorizado.

## 11. Estado y decisiones pendientes

Este documento no constituye una auditoría del front vigente ni resultados estadísticos. Se inspeccionó el HTML de referencia (CSS, estructura, filtros, renderizado y hallazgos); no se verificó el front actual de proyecciones ni se ejecutaron consultas comerciales. Pendientes: inventario exacto de la tabla existente, disponibilidad de históricos por corte, definición operativa de bruto/neto, cobertura de enlaces entre fuentes, elección de variables, calibración de rangos/índices/alertas. Los ejemplos de distribución y ventanas son candidatos de diseño, no resultados ni contratos de producción. No iniciar implementación hasta resolver las dependencias analíticas correspondientes.
