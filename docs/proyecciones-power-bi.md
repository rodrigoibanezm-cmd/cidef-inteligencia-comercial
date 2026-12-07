# PROYECCIONES POWER BI — Especificación para LLM

Estado: diseño funcional y analítico aprobado conceptualmente; implementación pendiente. «Power BI» designa el patrón de exploración visual, no una obligación de utilizar Microsoft Power BI.

## 1. Objetivo y alcance

Transformar el front de proyecciones de CIDEF en un monitor diario de evolución comercial, diagnóstico y pronóstico de cierre. Alcance inicial: tiendas propias, con navegación compañía → sucursal → vendedor y filtros de marca, familia y modelo. Mantener el proceso actual de captura y seguimiento de proyecciones; no sustituirlo ni modificar sus reglas por razones visuales. El mínimo obligatorio es conservar el 100% de la información, funcionalidades y acciones del front administrativo vigente, con la estética, densidad e interacción del HTML de referencia y mayor profundidad analítica. Mantener intacta la captura operativa. La matriz consolidada de todas las sucursales permanece al final de la pantalla en todos los monitores; no convertirla en una pestaña independiente.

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

Estado global único: año, mes comercial, semana comercial, fecha de corte, supervisor(es), sucursal(es), vendedor(es), marca(s), familia(s), modelo(s), versión(es), métrica, granularidad y referencia histórica. Filtros jerárquicos dependientes marca → familia → modelo → versión y supervisor → sucursal → vendedor; multiselección y combinación entre jerarquías. El mismo estado alimenta SALES, proyecciones, NV, ENF, FORUM, CRM y comparativos cuando la fuente soporta cada dimensión. Cuando no la soporta, identificar explícitamente la limitación; no simular un filtrado ni mostrar cifras globales como filtradas. Filtros multiselección, limpiar filtros, resumen visible de selección. Al seleccionar un elemento de gráfico/ranking, actualizar en forma coherente los demás componentes. El usuario puede navegar sin abrir una pantalla por tienda.

Una dimensión no debe ocultar su contexto: en una comparación por sucursal, mantener el universo de sucursales y resaltar la seleccionada; un donut de mix conserva su denominador pertinente. Documentar excepciones de filtro explícitamente (como hace el HTML de referencia para segmentos, región y ranking). Los filtros locales no cambian silenciosamente el estado global. Mantener disponibles las tres modalidades: exploración libre, matriz consolidada y exploración guiada.

## 4. Matriz consolidada obligatoria

Todas las sucursales en filas hacia abajo, en una matriz permanente al final de cada monitor, con total compañía y vendedores desplegables dentro de cada sucursal. Nunca exigir cambiar de pestaña o abrir cada tienda para ver el listado. No exigir abrir sucursales individualmente para ver cifras. Primera columna fija; encabezado fijo cuando hay scroll; orden por cualquier métrica; selección de columnas y vistas rápidas; alineación numérica constante, incluso con datos faltantes. Mantener totales y universo de comparación; indicar si un filtro limita el universo.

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

## 8. «Qué ver» — exploración guiada y alertas accionables

Componente principal visible en la pantalla inicial, con nombre «Qué ver». Detectar automáticamente hasta 3–5 hallazgos relevantes según el corte y los filtros activos, positivos y negativos. No rellenar con alertas triviales cuando no exista evidencia. Clasificar por magnitud de desviación, impacto esperado en unidades, persistencia, capacidad de anticipación y suficiencia de evidencia. Calibrar criterios y umbrales retrospectivamente. Evitar repetición del mismo problema en varias alertas; agrupar causas relacionadas sin afirmar causalidad no probada.

Casos candidatos: caída anticipada de NV/cotizaciones; deterioro de conversión; acumulación ENF; aceleración marca/modelo en una sucursal; recuperación probable pese a baja facturación; concentración del riesgo en sucursales o vendedores; desacople entre ritmo propio y mercado. Mostrar qué ocurre, magnitud en unidades/porcentaje, comparador, corte, impacto y por qué merece atención. Cada hallazgo muestra los filtros/dimensiones asociados y una acción de selección; nunca limitarse a un texto explicativo.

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
    "monitor": "commercial|projections|forum|products|management",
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

Al pulsar un hallazgo, aplicar todo `view_state` en una sola operación: monitor especializado, filtros globales (incluidas jerarquías y multiselecciones), rango temporal, gráfico central, gráficos secundarios, dimensión de ranking, métricas, columnas/orden de matriz y resaltados. Los componentes deben mostrar exactamente la evidencia que motivó la alerta; mantener la matriz inferior en pantalla y ofrecer restablecimiento a la vista previa/general. Validar la compatibilidad de las dimensiones antes de ofrecer la alerta. No navegar a una página aislada ni perder contexto. Permitir modificar filtros manualmente y volver al estado general. Mostrar estado activo y razón del hallazgo. El LLM puede redactar explicaciones a partir de evidencia calculada; no inventar cifras, rankings o causas. Preferir detección y cálculos deterministas para señales simples; no exigir LLM para renderizar o actualizar indicadores.

## 8.1 Monitores especializados y continuidad funcional

El área superior cambia por monitor, no la matriz inferior. Mantener filtros globales, selección activa y «Qué ver» accesibles en todos.

| Monitor | Información mínima y ampliaciones |
|---|---|
| Comercial | Facturado, vendido, ENF, meta, cumplimiento, esperado, brecha, evolución diaria/semanal/mensual, histórico comparable MoM/YoY y contexto RVM. |
| Proyecciones | Evaluación de semana anterior, compromiso vigente, nueva proyección, cierre proyectado, cumplimiento, desviación, sesgo, precisión histórica y pronóstico estadístico/combinado con intervalo validado. |
| FORUM | Cotizaciones, solicitudes, aprobaciones, precursados, cursados, UFI, otras financieras, penetración, evolución, desglose y conversión por cohorte cuando exista enlace certificado. Diferenciar flujos, stocks y unidades. |
| Productos | Marca, familia, modelo, versión; mix, ranking, variación, conversión NV y desempeño histórico por producto. |
| Gestión | Supervisor, sucursal, vendedor; dotación, productividad, CRM (asignados, trabajados, porcentaje, Won, Showroom), actividad y comparación. |

Gráfico central dominante, KPI compactos, donuts de mix/participación, rankings con dimensión seleccionable, series comparativas y diagnósticos vinculados. Toda selección significativa puede cruzar filtros. No confundir un ranking de volúmenes con una tasa de conversión. Mantener densidad y profundidad equivalentes al HTML de referencia, no reemplazarlo por un conjunto reducido de tarjetas.

### Inventario del front administrativo vigente (inspección de main, 2026-12-07)

Fuente: `public/proyeccion-admin.html` del repositorio `cidef-inteligencia-comercial`. Mantener sus capacidades como piso de aceptación, aunque cambie la organización visual:

- Ventas: facturados del mes, comparación contra proyección, brecha, ENF, desglose por marca, año y mes anteriores completos, comparación al corte, tendencias de cuatro meses al mismo corte y completos.
- Proyección siguiente: facturado + ENF + proyección declarada, total potencial, referencias históricas y desglose por marca; ENF no se presenta como facturación realizada.
- Proyecciones: unidades última semana, comparación semanal YoY y cuatro meses, evolución semanal del mes, proyección por tienda y marca.
- Matriz: filas de todas las sucursales, dotación/vendedores desplegables; columnas fijas facturado/enviado y total vendido; grupos evaluación anterior (venta, proyección, brecha), compromiso previo (venta, proyección, ENF, brecha), nueva proyección (proyección, cierre proyectado), comercial (vendidos, F/D, entrada próxima semana), FORUM (cotizaciones, aprobados, precursados, UFI, penetración), CRM (asignados, trabajados, %, Won, Showroom), comparativos MoM/YoY (al corte y mes completo).
- Resumen por vendedor: VIN, mes anterior, proyección, ENF, potencial, cotizaciones, aprobados, UFI, precursados, otros créditos.
- Financiamiento compañía: cotizaciones, aprobados, UFI, otros créditos, precursados, tendencias y cortes correspondientes.
- El código vigente contiene ajustes excepcionales de compromisos por sucursal para noviembre de 2026. No generalizarlos ni perder su significado al migrar; revisar su origen antes de reemplazarlos. No inventar distribución por vendedor o marca.

Agregar a la matriz las vistas Predictibilidad y Productos y mantener las dimensiones actuales de Proyecciones, Comercial, FORUM, CRM y Comparativos. Mantener columnas configurables, filas alineadas, vendedores expandibles, totales y primera columna fija. Auditar las restantes acciones y rutas antes de implementar; este inventario de lectura no equivale a una prueba funcional completa.

### Validación específica del pronóstico semanal

El front actual documenta que el compromiso del lunes corresponde a facturación de martes a lunes siguiente. Usar esa ventana en todo backtest y no lunes–domingo. Comparar en las mismas sucursales/semanas: compromiso original del supervisor, NV nuevas y abiertas conocidas antes del inicio, NV con abono observadas al corte, referencia histórica y modelo combinado. Medir Pearson, WAPE fuera de muestra, sesgo y error en unidades; separar semanas normales y de cierre. Calibrar únicamente con semanas anteriores y medir aportación incremental de cada señal.

Resultados exploratorios anteriores con lunes–domingo (NO aptos para publicación): 138 sucursal-semana, 1.004 proyectadas vs 845 facturadas, sesgo +18,8%; comparación de 49 observaciones entre supervisor y NV; evaluación temporal de 36 observaciones con WAPE supervisor 47,1%, NV 50,2%, NV con abono 52,0%, combinación de pesos iguales 44,7%. No tratarlos como conclusión definitiva: ventana incorrecta, cobertura parcial de tiendas y archivos NV, identidad NV no certificada. Recalcular con la semana operativa, resolver identidad y cobertura, probar calibración y documentar evidencia antes de activar un indicador predictivo productivo.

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
- «Qué ver» genera hallazgos según la selección activa; un clic configura todos los filtros, monitor, gráficos y matriz en una vista reproducible que explica la evidencia. El usuario puede modificar y restablecer la selección.
- Paridad del 100% con información y funcionalidades vigentes mediante inventario comparado, sin perder FORUM, CRM, comparativos, proyecciones ni matriz permanente. Las nuevas dimensiones funcionan transversalmente o declaran falta de soporte.
- La profundidad visual y analítica debe igualar o superar al HTML de referencia: filtros jerárquicos, KPI, series, donuts, rankings, comparativos, diagnósticos y navegación cruzada; una maqueta reducida de tarjetas no satisface el requisito.
- Facturado, ENF, vendido y etapas comerciales no presentan doble conteo; faltantes se muestran como tales.
- Pronóstico y alertas validados temporalmente, con errores, cobertura y limitaciones documentados; no confundir proyección declarada con pronóstico.
- No hay modificación de producción, repositorios o reglas de negocio fuera del alcance autorizado.

## 11. Estado y decisiones pendientes

Actualización 2026-12-07: se inspeccionó el HTML de referencia y el código del front administrativo vigente en main; se incorporan su inventario mínimo y los requisitos aprobados de paridad, monitores, filtros, matriz y «Qué ver». La paridad funcional aún requiere verificación de rutas y acciones. La reconstrucción histórica NV ya está persistida en PostgreSQL como investigación no certificada; falta resolver identidad y cambio de universo el 9 de noviembre. Los resultados predictivos exploratorios requieren recalcular la semana martes–lunes antes de mostrarlos. Pendientes: cobertura temporal por fuente, semántica bruto/neto, enlaces entre fuentes, calibración de rangos/índices/alertas, soporte dimensional P1/P2. Se puede diseñar el prototipo visual sin publicar métricas no validadas ni alterar el front operativo; los datos productivos quedan condicionados a sus contratos. No hay implementación ni despliegue del nuevo front.
