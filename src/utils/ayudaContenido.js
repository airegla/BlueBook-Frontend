// Nombre: ayudaContenido.js
// Ruta: frontend/src/utils/ayudaContenido.js
// Qué hace: contenido estructurado de la guía de operación (inicio rápido, flujo, matriz de
// impacto, referencia por pantalla y glosario) que consume la página Ayuda.

export const INICIO_RAPIDO = [
  {
    numero: 1,
    titulo: "Ingresar con un usuario válido",
    detalle:
      "El acceso es obligatorio con email y contraseña (sesión de 8 horas). ADMIN puede administrar usuarios, auditoría, reabrir períodos y liquidaciones; USER realiza la carga operativa, importación, liquidación, PDF y reportes.",
    ruta: "/login",
    accion: "Ir al login",
  },
  {
    numero: 2,
    titulo: "Revisar Categorías de monotributo",
    detalle:
      "El seed precarga A–D con valores revisables de 400.000 a 1.000.000 en tope y cuota. Reemplazalos por los valores AFIP vigentes. El tope se usa para avisar si el sueldo bruto lo supera; la cuota no se calcula automáticamente, el monto se carga en cada MonotributoConfig.",
    ruta: "/categorias",
    accion: "Ir a Categorías",
  },
  {
    numero: 3,
    titulo: "Revisar Gremios",
    detalle:
      "Vienen 3 conjuntos base: Empleados de Comercio - Rosario, Panaderos/Confiteros/Heladeros - Rosario y Monotributista. Cada gremio define el porcentaje de antigüedad anual (default 1%) y agrupa empleados y conceptos. No hay propagación automática de conceptos.",
    ruta: "/gremios",
    accion: "Ir a Gremios",
  },
  {
    numero: 4,
    titulo: "Revisar o crear Conceptos",
    detalle:
      "El seed trae 38 conceptos extraídos de recibos/ejemplos (HABER y DEBE). Revisá cuáles usás y desactivá los que no. Definí tipo (suma/resta), fórmula, categoría, opciones de recibo y gremios. El nombre exacto se usa para mapear columnas al importar planillas.",
    ruta: "/conceptos",
    accion: "Ir a Conceptos",
  },
  {
    numero: 5,
    titulo: "Cargar Empleados",
    detalle:
      "Datos mínimos: apellido, nombre, DNI y fecha de ingreso. Completá horas anotadas, categoría de convenio, gremios (puede tener varios), email para PDF y, si querés recordar el nombre de planilla, el campo 'Nombre en planilla'. La baja es lógica (DADO_DE_BAJA).",
    ruta: "/empleados",
    accion: "Ir a Empleados",
  },
  {
    numero: 6,
    titulo: "Crear el Período",
    detalle:
      "Indicá año y mes (únicos). El período nace ABIERTO y es el contenedor de recibos blancos, horas, conceptos, monotributo, aguinaldos y liquidaciones. Cuando terminás el mes se CIERRA; reabrirlo es solo para ADMIN.",
    ruta: "/periodos",
    accion: "Ir a Períodos",
  },
  {
    numero: 7,
    titulo: "Cargar los datos del período",
    detalle:
      "Opción A: Importar planilla (Excel/CSV/TSV) con previsualización y confirmación. Opción B: carga manual en Carga y liquidación (recibo blanco, horas, conceptos, monotributo y aguinaldo). La importación solo precarga datos, no liquida.",
    ruta: "/importar",
    accion: "Importar planilla",
  },
  {
    numero: 8,
    titulo: "Liquidar cada empleado",
    detalle:
      "Revisá los 6 bloques de Carga y liquidación, elegí tipo de documento, forma de pago y fecha de pago, y presioná Liquidar. La liquidación queda LIQUIDADO (inmutable) con asientos y snapshot. Después podés ver asientos, PDF, pagos, notas/ajustes o reabrir (ADMIN, solo si no tiene pagos).",
    ruta: "/liquidacion",
    accion: "Ir a Carga y liquidación",
  },
  {
    numero: 9,
    titulo: "Entregar, controlar y cerrar",
    detalle:
      "Desde el detalle o Historial generá/descargá/imprimí/enviá la boleta PDF, registrá pagos parciales o totales y notas/ajustes. Consultá Reportes y exportá CSV/PDF. Al finalizar el mes, cerrá el período.",
    ruta: "/historial",
    accion: "Ir a Historial",
  },
];

export const FLUJO_PASOS = [
  {
    titulo: "1. Maestros",
    detalle: "Categorías → Gremios → Conceptos → Empleados",
    impacto:
      "Define las reglas previas: topes/cuotas de monotributo, porcentaje de antigüedad, fórmulas y tipo de conceptos, y datos de ficha de cada empleado.",
  },
  {
    titulo: "2. Período",
    detalle: "Períodos → nuevo período mensual",
    impacto: "Todo dato de carga y toda liquidación pertenece a un período. Si está CERRADO no se modifica.",
  },
  {
    titulo: "3. Precarga",
    detalle: "Importar planilla o carga manual",
    impacto:
      "Se cargan ReciboBlanco (NETO), HorasTrabajadas, ConceptoIngreso, MonotributoConfig y Aguinaldo. Nada se liquida aún.",
  },
  {
    titulo: "4. Liquidación",
    detalle: "Carga y liquidación → elegir período + empleado → Liquidar",
    impacto:
      "El motor genera asientos, totales, advertencias y snapshot. Estado LIQUIDADO; ya no se recalcula ni edita.",
  },
  {
    titulo: "5. Salida y seguimiento",
    detalle: "Detalle / Historial → PDF, pagos, notas/ajustes; Reportes; exportaciones",
    impacto:
      "PDF inmutable desde snapshot; pagos reducen saldo (CERRADO al cubrir total); notas/ajustes corrigen; reportes consolidan y exportan.",
  },
  {
    titulo: "6. Cierre",
    detalle: "Períodos → Cerrar (reapertura solo ADMIN)",
    impacto:
      "Bloquea cargas, liquidaciones, pagos, notas e importación del período; permite reimprimir boletas y consultar reportes. Todo queda auditado.",
  },
];

export const MATRIZ_IMPACTO = [
  {
    dato: "Recibo blanco (NETO)",
    donde: "Carga y liquidación / Importar planilla",
    impacto:
      "Ingreso principal 'Recibo blanco (NETO)'. Si existe, la antigüedad se considera incluida en el NETO (no se suma). Es la base del valor hora sugerido.",
  },
  {
    dato: "Horas trabajadas / horas en blanco",
    donde: "Carga y liquidación / Importar planilla / Empleado",
    impacto:
      "Horas base = horas en blanco o, si está vacío, horas anotadas de la ficha. Delta = trabajadas − base: positivo genera ingreso 'Horas en negro', negativo egreso 'Horas no trabajadas'. Valor hora = base neta ÷ horas base (editable manual).",
  },
  {
    dato: "Conceptos aplicados",
    donde: "Carga y liquidación / Importar planilla",
    impacto:
      "HABER suma (INGRESO) y DEBE resta (EGRESO). La fórmula define el cálculo; los originados por importación quedan con origen IMPORTACION y son editables.",
  },
  {
    dato: "Monotributo",
    donde: "Carga y liquidación",
    impacto:
      "Pagado por EMPRESA: ingreso 'Pago monotributo empresa' + egreso 'Monotributo' (neto 0). Pagado por EMPLEADO: solo ingreso (suma al líquido real). El tope de la categoría genera aviso si el sueldo bruto lo supera.",
  },
  {
    dato: "Aguinaldo / SAC",
    donde: "Carga y liquidación",
    impacto:
      "En junio/diciembre, automático = 50% del NETO de recibo blanco más alto del semestre. Un aguinaldo manual se respeta salvo 'Recalcular forzando'. No cargues a la vez aguinaldo y un concepto SAC si no querés duplicarlo.",
  },
  {
    dato: "% Antigüedad del gremio",
    donde: "Gremios",
    impacto:
      "Solo se calcula antigüedad si NO hay recibo blanco: base de conceptos SUELDO × porcentaje × años. Con recibo blanco queda dentro del NETO.",
  },
  {
    dato: "Horas anotadas",
    donde: "Empleados",
    impacto:
      "Default de horas en blanco al crear HorasTrabajadas y respaldo de horas base para el valor hora sugerido.",
  },
  {
    dato: "Nombre en planilla",
    donde: "Empleados / Importar planilla",
    impacto:
      "Si coincide con el nombre de la planilla (sin tildes/mayúsculas), el vínculo se recuerda con score 100. Al asignar manualmente se guarda el nombre normalizado.",
  },
  {
    dato: "Email del empleado y SMTP",
    donde: "Empleados y .env",
    impacto:
      "Necesarios para 'Enviar por mail' la boleta. Si falta email o SMTP, la app muestra error claro y no bloquea la liquidación.",
  },
  {
    dato: "Categoría de monotributo (tope/cuota)",
    donde: "Categorías",
    impacto:
      "Alimenta el selector de Monotributo. Si tope o cuota están vacíos avisa 'datos AFIP sin cargar'; si el sueldo bruto supera el tope avisa 'tope superado'. No bloquea la liquidación.",
  },
  {
    dato: "Estado del período",
    donde: "Períodos",
    impacto:
      "ABIERTO permite cargas, liquidaciones, pagos, notas e importación. CERRADO bloquea todo eso y solo permite consultar/reimprimir/reportar.",
  },
];

export const SECCIONES = [
  {
    id: "dashboard",
    titulo: "Dashboard",
    ruta: "/",
    queHace:
      "Muestra una fotografía operativa al ingresar: cantidad de empleados activos, períodos abiertos, liquidaciones en estado LIQUIDADO y pendientes/cerradas, accesos rápidos y las últimas 5 liquidaciones.",
    impacto:
      "Es solo lectura: no modifica datos. Sirve para saber si hay períodos abiertos para cargar, cuántas liquidaciones están pendientes de pago/cierre y qué últimos documentos se generaron (la fecha mostrada usa la fecha de pago).",
    opciones: [
      { nombre: "Tarjetas de resumen", detalle: "Cuentan empleados ACTIVO, períodos ABIERTO y liquidaciones por estado." },
      { nombre: "Accesos rápidos", detalle: "Enlaces a Carga y liquidación, Historial, Reportes, Importar planilla y Auditoría (ADMIN)." },
      { nombre: "Últimas liquidaciones", detalle: "5 documentos recientes con empleado, período, tipo, estado, líquido real y fecha." },
    ],
    notas: ["Si ves un período CERRADO en la lista, recordá que solo un ADMIN puede reabrirlo desde Períodos."],
  },
  {
    id: "liquidacion",
    titulo: "Carga y liquidación",
    ruta: "/liquidacion",
    queHace:
      "Es la pantalla de trabajo central. Para un período y un empleado carga en orden: (1) Recibo blanco, (2) Horas trabajadas, (3) Conceptos aplicados, (4) Monotributo, (5) Aguinaldo y (6) Liquidar. Debajo lista los documentos del empleado en el período y abre el detalle con acciones.",
    impacto:
      "Todo lo cargado aquí alimenta el motor: sueldoBruto = suma de INGRESOS; liquidoReal = suma de INGRESOS − suma de EGRESOS; saldoAdeudado = liquidoReal. Al liquidar se generan asientos y snapshotJson y el documento pasa a LIQUIDADO (inmutable). Cambios posteriores en los datos no modifican una liquidación ya generada; si hay que corregir se reabre (ADMIN, sin pagos) o se emite nota/ajuste.",
    opciones: [
      {
        nombre: "Período y Empleado",
        detalle:
          "Selector superior. Solo lista períodos ABIERTOS (más el seleccionado por enlace). Si el período está CERRADO, todos los bloques quedan deshabilitados. Debajo muestra una ficha resumen del empleado con gremios, ingreso y horas anotadas.",
      },
      {
        nombre: "1. Recibo blanco (NETO)",
        detalle:
          "NETO informado por el contador. Se registra como INGRESO 'Recibo blanco (NETO)'. Si existe recibo blanco, la antigüedad se considera ya incluida en el NETO (no se agrega otro asiento). Es la base principal del valor hora sugerido. Origen MANUAL o IMPORTACION.",
      },
      {
        nombre: "2. Horas trabajadas",
        detalle:
          "Horas trabajadas (total) y horas en blanco (si se deja vacío, usa las horas anotadas de la ficha). Valor hora sugerido = base neta ÷ horas base; base neta = NETO del recibo blanco o, si no hay recibo, suma de conceptos HABER. Marcar 'Valor hora manual (fijar)' usa el valor cargado y no se recalcula. Delta = trabajadas − base: si es positivo genera INGRESO 'Horas en negro'; si es negativo, EGRESO 'Horas no trabajadas' (por delta × valor hora).",
      },
      {
        nombre: "3. Conceptos aplicados",
        detalle:
          "Selector de conceptos activos vinculados a los gremios del empleado (si ninguno tiene vínculo, muestra todos los activos). Al elegir un concepto precarga fórmula, cantidad por defecto, importe por defecto o último valor. HABER suma y DEBE resta. Se pueden agregar, editar (cantidad/importe unitario/monto/observaciones) o quitar mientras el período esté abierto. La columna Origen muestra MANUAL o IMPORTACION.",
      },
      {
        nombre: "Fórmulas de conceptos",
        detalle:
          "MANUAL: monto directo. CANTIDAD_IMPORTE: cantidad × importe unitario. PORCENTAJE: porcentaje (cantidad) × base (importe unitario) ÷ 100. PROPORCIONAL_30: cantidad de días × importe unitario ÷ 30 (ej. sueldo mensual × días/30). Editar el monto recalcula cantidad/importe unitario hacia atrás; editar cantidad o importe recalcula el monto.",
      },
      {
        nombre: "4. Monotributo",
        detalle:
          "Categoría (desde Categorías), pagado por EMPRESA o EMPLEADO y monto. EMPRESA genera dos asientos (INGRESO 'Pago monotributo empresa' + EGRESO 'Monotributo', neto 0); EMPLEADO genera solo el INGRESO (suma al líquido real). La categoría se valida contra Categorías y avisa si faltan datos o si el sueldo bruto supera el tope.",
      },
      {
        nombre: "5. Aguinaldo (SAC)",
        detalle:
          "En junio y diciembre (mes 6/12) el botón 'Calcular automático' calcula 50% del NETO de recibo blanco más alto del semestre (enero-junio / julio-diciembre). Un aguinaldo manual se guarda como calculado=false y se respeta al liquidar; 'Recalcular forzando' lo reemplaza. También se puede cargar un monto manual en cualquier mes. Evitá cargar además un concepto SAC para no duplicar el importe.",
      },
      {
        nombre: "6. Liquidar",
        detalle:
          "Tipo de documento: LIQUIDACION (mensual) o LIQUIDACION_FINAL (baja; pide motivo RENUNCIA/DESPIDO y fecha de baja, que por defecto toma la fecha de egreso del empleado). Forma de pago: EFECTIVO, TRANSFERENCIA o MIXTO (exige monto de transferencia ≤ líquido real). Fecha de pago: se guarda en el snapshot y se usa para filtros de reportes y PDF. Al confirmar se crean asientos y snapshot y queda LIQUIDADO.",
      },
      {
        nombre: "Documentos del empleado en el período",
        detalle:
          "Lista LIQUIDACION, LIQUIDACION_FINAL, notas y ajustes con estado, versión, sueldo bruto, líquido real y saldo. 'Ver detalle' abre el modal de Detalle de liquidación.",
      },
    ],
    notas: [
      "Estados: PENDIENTE (editable/eliminable, sin asientos definitivos), LIQUIDADO (inmutable, congelado en snapshot), CERRADO (saldo pagado, no admite más pagos ni reapertura).",
      "Si ya existe una LIQUIDACION PENDIENTE sin reabrir para ese empleado y período, el sistema pide eliminarla antes de volver a liquidar.",
      "Las advertencias (sin recibo blanco, tope superado, etc.) informan pero no bloquean; los errores de validación sí bloquean.",
      "No se puede cargar nada en un período CERRADO; para modificarlo un ADMIN debe reabrirlo.",
    ],
  },
  {
    id: "historial",
    titulo: "Historial",
    ruta: "/historial",
    queHace:
      "Lista todas las liquidaciones y documentos con filtros por período, empleado y gremio, búsqueda, corte por fecha de pago y paginador. Cada fila permite ver el detalle y descargar el PDF si no está PENDIENTE.",
    impacto:
      "Es la vista de seguimiento y corrección. Desde el detalle se registran pagos, notas/ajustes, reapertura (ADMIN), eliminación de PENDIENTES y acciones de PDF/mail. Las acciones cambian el estado y el saldo del documento y quedan auditadas.",
    opciones: [
      { nombre: "Filtros y búsqueda", detalle: "Período, empleado, gremio, texto libre y rango de fechas sobre la fecha de pago; paginador de 10 filas." },
      { nombre: "Ver detalle", detalle: "Abre asientos, pagos, versiones archivadas, advertencias y acciones. Los botones se habilitan según estado y período." },
      { nombre: "Registrar pago", detalle: "Solo LIQUIDADO con saldo > 0 y período ABIERTO. Crea PagoLiquidacion + asiento EGRESO 'Pago' vinculado, baja saldoAdeudado y al cubrir el total pasa a CERRADO." },
      { nombre: "Nueva nota / ajuste", detalle: "Crea un documento independiente LIQUIDADO con su asiento y snapshot: NOTA_CREDITO suma (INGRESO), NOTA_DEBITO resta (EGRESO), AJUSTE suma o resta según signo del monto (0 inválido). Requiere período abierto." },
      { nombre: "Reabrir (ADMIN)", detalle: "Solo LIQUIDADO, sin pagos y con período ABIERTO. Pasa a PENDIENTE con reabierta=true y archiva una LiquidacionVersion; al re-liquidar se conservan asientos y se agrega un asiento AJUSTE_REAPERTURA por la diferencia, subiendo la versión. CERRADO no se reabre: se corrige con nota/ajuste." },
      { nombre: "Eliminar PENDIENTE", detalle: "Solo PENDIENTE no reabierta y período abierto; borra asientos, pagos y versiones." },
      { nombre: "PDF y mail", detalle: "Consultar PDF (abre inline), Descargar PDF, Imprimir (descarga y abre el PDF en el visor; no usa impresión directa del navegador) y Enviar por mail (requiere email del empleado y SMTP configurado). La descarga directa de la tabla también descarga el PDF." },
    ],
    notas: [
      "Una liquidación LIQUIDADO/CERRADO no se recalcula; el PDF se reimprime desde el snapshot congelado sin consultar datos mutables.",
      "Si el envío de mail falla por configuración faltante, muestra el error y no cambia el estado de la liquidación.",
    ],
  },
  {
    id: "reportes",
    titulo: "Reportes",
    ruta: "/reportes",
    queHace:
      "Consolida información de liquidaciones, horas, aguinaldos, monotributo y antigüedad con filtros por período, empleado, gremio, estado y rango de fechas (corte por fecha de pago). Muestra totales, tarjetas y tablas por empleado, período, gremio y detalle de documentos.",
    impacto:
      "Solo lectura. La exportación CSV/PDF usa exactamente los filtros aplicados del último reporte generado. Los valores salen de las liquidaciones y datos del período, sin recalcular.",
    opciones: [
      { nombre: "Filtros", detalle: "Período, empleado, gremio, estado (PENDIENTE/LIQUIDADO/CERRADO), desde y hasta. 'Generar reporte' aplica; 'Limpiar filtros' vuelve a todos." },
      { nombre: "Resumen y tablas", detalle: "Totales (documentos, sueldo bruto, líquido real, neto blanco, saldo, pagado, antigüedad), horas (trabajadas, blanco, delta, valor hora promedio), aguinaldos, monotributo y tablas paginadas con buscador." },
      { nombre: "Exportar CSV", detalle: "Descarga .csv UTF-8 con BOM, separador ';', decimal coma, secciones TOTALES/HORAS/AGUINALDOS/MONOTRIBUTO/POR EMPLEADO/POR PERIODO/POR GREMIO/DETALLE. Se abre directamente en Excel." },
      { nombre: "Exportar PDF", detalle: "Descarga .pdf A4 horizontal con filtros, totales, resumen y las mismas tablas paginadas; sin nombre de empresa. Ambas exportaciones quedan auditadas." },
    ],
    notas: ["Usá el rango de fechas sobre fecha de pago para cerrar un mes; las liquidaciones sin fecha de pago no entran en rangos de fecha."],
  },
  {
    id: "empleados",
    titulo: "Empleados",
    ruta: "/empleados",
    queHace:
      "Alta, edición, búsqueda (nombre, DNI, legajo), corte por fecha de ingreso, paginador y baja lógica de empleados. Permite asignar varios gremios (relación M:N).",
    impacto:
      "La ficha define cómo se liquida y se busca cada persona: fecha de ingreso para antigüedad, horas anotadas como default de horas en blanco/valor hora, gremios para filtrar conceptos, nombre en planilla para la importación, email para enviar el PDF y categoría de convenio para mostrarla en la boleta.",
    opciones: [
      { nombre: "Apellido * / Nombre * / DNI *", detalle: "Obligatorios. El DNI es único; se usa en búsquedas, matching y PDF." },
      { nombre: "CUIL", detalle: "Opcional; se muestra en el PDF y sirve como validación adicional al importar planillas." },
      { nombre: "Legajo / Puesto", detalle: "Opcionales; se imprimen en el PDF y se muestran en listados." },
      { nombre: "Email", detalle: "Destino para 'Enviar por mail' la boleta PDF." },
      { nombre: "CBU", detalle: "Dato informativo de ficha; no se usa en el cálculo." },
      { nombre: "Fecha de ingreso *", detalle: "Base para el cálculo de antigüedad (años y meses) y validación de que el empleado no ingrese después del período." },
      { nombre: "Fecha de egreso", detalle: "Se usa para baja y liquidación final; si el empleado está dado de baja, genera advertencias al liquidar/importar." },
      { nombre: "Estado", detalle: "ACTIVO o DADO_DE_BAJA. La baja lógica conserva historial y no permite borrado físico." },
      { nombre: "Horas anotadas (base)", detalle: "Default de 'horas en blanco' al crear horas trabajadas y respaldo para el valor hora sugerido (base neta ÷ horas)." },
      { nombre: "Categoría convenio", detalle: "Texto libre que se muestra en ficha y PDF; los conceptos de categoría de convenio se manejan aparte con 'Es categoría de convenio'." },
      { nombre: "Nombre en planilla", detalle: "Nombre normalizado para recordar la vinculación en la importación (coincidencia exacta = score 100). Se completa al elegir empleado manualmente en la importación." },
      { nombre: "Gremios", detalle: "Checkboxes múltiples. Definen los conceptos disponibles (los vinculados a sus gremios) y el porcentaje de antigüedad aplicable; un empleado puede tener más de un gremio o ser monotributista." },
      { nombre: "Observaciones", detalle: "Notas internas de ficha." },
    ],
    notas: [
      "Dar de baja (botón Baja) no elimina: pasa a DADO_DE_BAJA y completa fecha de egreso. Un empleado dado de baja se puede importar o liquidar para regularizar el período con advertencia.",
      "Si agregás un empleado nuevo con período ya abierto, cargale primero los datos del período o usá Importar planilla.",
    ],
  },
  {
    id: "gremios",
    titulo: "Gremios",
    ruta: "/gremios",
    queHace:
      "Administra los conjuntos/etiquetas que agrupan empleados y conceptos. El seed crea Empleados de Comercio - Rosario, Panaderos/Confiteros/Heladeros - Rosario y Monotributista. Permite alta, edición y baja lógica.",
    impacto:
      "Su porcentaje de antigüedad se usa cuando no hay recibo blanco (antigüedad = base SUELDO × % × años). Sus vínculos con conceptos determinan qué conceptos ve el operario al cargar un empleado de ese gremio y agrupan reportes. No propaga conceptos automáticamente a empleados.",
    opciones: [
      { nombre: "Nombre *", detalle: "Nombre visible en fichas, conceptos y reportes." },
      { nombre: "Scope", detalle: "PROVINCIAL o NACIONAL (etiqueta organizativa)." },
      { nombre: "Provincia / Ciudad", detalle: "Datos geográficos opcionales (ej. Santa Fe / Rosario)." },
      { nombre: "Antigüedad (% anual)", detalle: "Se muestra en porcentaje (ej. 1 = 1% por año) y se guarda como fracción (0.01). Aplica sobre conceptos HABER de categoría SUELDO cuando NO hay recibo blanco." },
      { nombre: "Descripción", detalle: "Nota breve del conjunto." },
      { nombre: "Activo", detalle: "Los gremios inactivos no se ofrecen para nuevas asignaciones; la baja es lógica (no elimina)." },
    ],
    notas: [
      "Un cambio de porcentaje de antigüedad afecta las próximas liquidaciones; no recalcula documentos LIQUIDADO/CERRADO.",
      "Para que un concepto aparezca al cargar empleados de un gremio, vinculalo en la pantalla Conceptos (checkbox de Gremios).",
    ],
  },
  {
    id: "conceptos",
    titulo: "Conceptos",
    ruta: "/conceptos",
    queHace:
      "Catálogo flexible de conceptos (HABER/DEBE) con nombre, código, categoría, fórmula, defaults, opciones y vínculo a uno o más gremios. El seed precarga 38 conceptos extraídos de recibos/ejemplos para revisar y curar.",
    impacto:
      "Son las líneas que se aplican a un empleado en el período (ConceptoIngreso). HABER suma al líquido y al sueldo bruto; DEBE resta del líquido. La fórmula define cómo se calcula el monto; el nombre normalizado permite que la importación de planilla mapee columnas a conceptos. Los flags deciden si se imprime, si usa unidades, si es fijo, si es categoría de convenio y si se actualiza su último valor.",
    opciones: [
      { nombre: "Nombre *", detalle: "Nombre del concepto. Es la clave visual y de mapeo en Importar planilla (se compara normalizado: sin tildes, mayúsculas, espacios simples)." },
      { nombre: "Código", detalle: "Código corto opcional que se imprime en la columna Cod. del PDF (ej. Bas, Ant, Pres)." },
      { nombre: "Tipo", detalle: "HABER (suma / INGRESO) o DEBE (resta / EGRESO)." },
      { nombre: "Categoría", detalle: "SUELDO (base para antigüedad), APORTES, SERVICIO u OTRO; agrupa y alimenta la base de antigüedad cuando no hay recibo blanco." },
      { nombre: "Fórmula", detalle: "MANUAL, CANTIDAD_IMPORTE, PORCENTAJE o PROPORCIONAL_30. Ver explicación en Carga y liquidación." },
      { nombre: "Orden", detalle: "Número para ordenar conceptos en listados, selector y libro/boleta." },
      { nombre: "Último valor", detalle: "Valor sugerido que se precarga al aplicar el concepto. Se actualiza automáticamente al liquidar si el concepto es de categoría de convenio." },
      { nombre: "Cantidad por defecto / Importe por defecto", detalle: "Valores que precarga la fila al elegir el concepto en Carga y liquidación." },
      { nombre: "Es blue", detalle: "Marca el concepto como parte del cálculo blue." },
      { nombre: "Es horas", detalle: "Indica que el concepto se expresa en horas/unidades (ej. Horas extra)." },
      { nombre: "Es fijo", detalle: "Concepto fijo por defecto; puede tener montoFijo por período vía versiones (API) o usar los defaults." },
      { nombre: "Es categoría de convenio", detalle: "Solo HABER. Identifica el listado corto de categorías del convenio y actualiza ultimoValor al usarse." },
      { nombre: "Muestra unidades", detalle: "Habilita cantidad/unidades en la carga y muestra la columna Unidades en el PDF." },
      { nombre: "Mostrar en recibo", detalle: "Si está destildado, el concepto suma/resta en el cálculo pero no se imprime como línea en el PDF." },
      { nombre: "Activo", detalle: "Los inactivos no se ofrecen para nuevas cargas pero conservan el historial; un concepto usado no se puede eliminar (409), se desactiva." },
      { nombre: "Gremios", detalle: "Vínculo M:N (al menos uno si está activo). Define qué empleados lo ven en el selector y en la importación se puede usar igual si está activo." },
    ],
    notas: [
      "El seed trae conceptos de recibos reales (Sueldo básico, Antigüedad, Presentismo, Jubilación, INSSJP, Obra Social, Sindicato, FAECYS, APOSECAC, Cuota Mutual, Colonia de vacaciones, etc.) y ejemplos (Horas extra, Domingo trabajado, Feriado, SAC, Premio, Bonificación, Bonos, Adelanto, Embargo, Cuota alimentaria, etc.). Revisalos y quedate con los de uso real; los que no uses desactivalos.",
      "El motor también genera conceptos automáticos que no están en el catálogo: Recibo blanco (NETO), Horas en negro/Horas no trabajadas, Antigüedad, Aguinaldo, Pago monotributo empresa/Monotributo, Pago parcial/final y Ajuste por reapertura.",
      "Los conceptos de aportes/contribuciones legales del recibo blanco quedan fuera del cálculo blue (D19); si los usás como descuentos blue, cargalos como DEBE manuales.",
    ],
  },
  {
    id: "periodos",
    titulo: "Períodos",
    ruta: "/periodos",
    queHace:
      "Crea y administra los períodos mensuales (año y mes únicos, nombre opcional que por defecto es AAAA-MM) y controla su estado ABIERTO/CERRADO. Incluye enlace directo a Liquidar para períodos abiertos.",
    impacto:
      "El período es el contenedor de todo el mes: recibos blancos, horas, conceptos, monotributo, aguinaldos, versiones de conceptos y liquidaciones. Mientras está ABIERTO se puede cargar y liquidar; CERRADO bloquea modificaciones, recálculos, pagos, notas e importación, pero permite reimprimir PDF y consultar reportes/historial.",
    opciones: [
      { nombre: "Nuevo período: Año * / Mes *", detalle: "Rango año 2000-2200 y mes 1-12; no se puede repetir la combinación año+mes." },
      { nombre: "Nombre", detalle: "Opcional; si queda vacío se genera AAAA-MM. Editable solo con período ABIERTO." },
      { nombre: "Liquidar", detalle: "Enlace a Carga y liquidación con el período preseleccionado." },
      { nombre: "Editar", detalle: "Solo permite cambiar el nombre y solo si está ABIERTO." },
      { nombre: "Cerrar", detalle: "Pasa a CERRADO y audita cerrar_periodo. Bloquea toda modificación del período." },
      { nombre: "Reabrir (ADMIN)", detalle: "Solo ADMIN; pasa CERRADO a ABIERTO y audita reabrir_periodo. USER no ve el botón y la API responde 403." },
      { nombre: "Eliminar", detalle: "Solo ABIERTO y sin registros asociados (versiones, conceptos, horas, recibos, monotributo, aguinaldos, liquidaciones). Es borrado físico." },
    ],
    notas: [
      "Cerrá el período solo cuando todas las liquidaciones, pagos y notas del mes estén revisados.",
      "Los documentos LIQUIDADO/CERRADO de un período reabierto siguen siendo inmutables: la reapertura del período habilita cargas nuevas, no recalcula lo ya liquidado.",
    ],
  },
  {
    id: "categorias",
    titulo: "Categorías de monotributo",
    ruta: "/categorias",
    queHace:
      "CRUD manual de las categorías de monotributo (código numérico, letra A–Z, tope de ingresos brutos, cuota, fuente y nota). El seed precarga solo A–D con valores revisables de 400.000 a 1.000.000 en tope y cuota (fuente PRECARGA).",
    impacto:
      "Alimenta el selector de Categoría en el bloque Monotributo de Carga y liquidación y las advertencias del motor: si falta tope o cuota avisa 'datos AFIP sin cargar'; si el sueldo bruto supera el tope avisa 'tope de monotributo superado'. No calcula la categoría ni la cuota automáticamente: el monto se carga en cada MonotributoConfig.",
    opciones: [
      { nombre: "Categoría (1-7) * / Letra *", detalle: "Identifican la categoría; la categoría es única y la letra una sola letra A-Z." },
      { nombre: "Tope ingresos brutos", detalle: "Límite anual de referencia usado para el aviso de tope contra el sueldo bruto." },
      { nombre: "Monto cuota", detalle: "Importe de referencia de la cuota mensual (se muestra como ayuda; el monto aplicado se carga manualmente en MonotributoConfig)." },
      { nombre: "Fuente / Nota", detalle: "Texto libre para documentar el origen (AFIP, PRECARGA, revisión) y observaciones." },
      { nombre: "Actualizado", detalle: "Fecha automática al crear/editar; visible en la tabla." },
    ],
    notas: [
      "Reemplazá la precarga A–D (400k–1M) por los valores AFIP reales antes de operar en serio.",
      "No se puede eliminar una categoría usada por un MonotributoConfig (error 409); primero cambiá/quitará esa configuración.",
      "Si agregás categorías E en adelante, recordá que el seed solo mantiene A–D y elimina las no usadas mayores a 4 al re-ejecutarse.",
    ],
  },
  {
    id: "importar",
    titulo: "Importar planilla",
    ruta: "/importar",
    queHace:
      "Lee la planilla mensual (Excel .xlsx/.xls, CSV con ; o , o TSV pegado desde Excel), detecta hojas y encabezado, mapea columnas, vincula empleados, evalúa filas (OK/AVISO/BLOQUEADO), muestra totales de control y, al confirmar, precarga datos del período en una transacción.",
    impacto:
      "Solo precarga ReciboBlanco (NETO), HorasTrabajadas, ConceptoIngreso y Aguinaldo (modo SAC) con origen IMPORTACION. No crea Liquidaciones, no calcula el líquido real y no genera PDF. Después de importar, los datos quedan disponibles y editables en Carga y liquidación para liquidar el período.",
    opciones: [
      { nombre: "Período y Tipo", detalle: "El período debe estar ABIERTO (CERRADO rechaza 409). Tipo HABERES (mensual) o SAC (aguinaldo); si el encabezado indica otro tipo, la app lo detecta, lo cambia y avisa." },
      { nombre: "Archivo o TSV pegado", detalle: "Archivo hasta 10 MB o matriz pegada; máximo 2000 filas. Hojas: si hay varias válidas, aparece selector y se recuerda la última hoja usada." },
      { nombre: "Detección de encabezado", detalle: "Busca en las primeras 30 filas una columna de nombre (NOMBRE/APELLIDO/EMPLEADO) y además NETO o SAC/AGUINALDO. La tabla termina en la primera columna sin título a la derecha del nombre; las filas posteriores a TOTAL se ignoran." },
      { nombre: "Mapeo de columnas", detalle: "NOMBRE/APELLIDO/EMPLEADO → matching; NETO/SUELDO NETO/RECIBO BLANCO → ReciboBlanco.neto; HORAS TRABAJADAS/HORAS/HS TRAB → HorasTrabajadas.horas; HORAS BLANCO/HORAS ANOTADAS/HS BLANCO → horasBlanco; DNI/CUIL → validación; TRANSFERENCIA/EFECTIVO → informativo de forma de pago; SAC/AGUINALDO → Aguinaldo.monto (modo SAC); BASE/SUELDO BRUTO → control SAC; TOTAL (fila) → control; nombre de un ConceptoGremio activo → ConceptoIngreso; columnas desconocidas con importes → aviso de ignorada." },
      { nombre: "Vinculación de empleados (scoring)", detalle: "100 si coincide exacto con Empleado.nombrePlanilla; 90 si todos los tokens de apellido+nombre coinciden en cualquier orden; 70 apellido completo + 2 tokens; 50 apellido + 2 tokens con sobrantes; 30 al menos 2 tokens; +5 si el empleado está ACTIVO. Menos de 70 (50/30) queda sugerido y requiere elección manual. Empate de score máximo = ambiguo. Elegir manualmente guarda el nombre normalizado en Empleado.nombrePlanilla." },
      { nombre: "Estados por fila", detalle: "OK (incluida por defecto), AVISO (se puede incluir revisando: coincidencia parcial, baja, duplicado, recibo blanco existente, neto que no coincide con conceptos, transferencia/efectivo inconsistentes, columna ignorada, total de planilla diferente, SAC > mitad de base) y BLOQUEADO (no se puede incluir: sin nombre, sin empleado, ambiguo sin elección, sin haberes/descuentos o neto ≤ 0, sin SAC)." },
      { nombre: "Totales de control", detalle: "Compara la suma de filas contra la fila TOTAL de la planilla (tolerancia $1) y muestra neto seleccionado, total planilla y suma de filas." },
      { nombre: "Confirmar importación", detalle: "Pide confirmación explícita y avisa si hay sobrescritura de ReciboBlanco. Envía solo filas seleccionadas con empleado asignado; el backend revalida período, empleados, conceptos, duplicados y reglas. Es idempotente por upsert: repetir no duplica. Al terminar muestra creadas/actualizadas y enlace a Liquidación del período." },
      { nombre: "Plantilla CSV", detalle: "Descarga un CSV de ejemplo UTF-8 con BOM con columnas APELLIDO Y NOMBRE;DNI;NETO;HORAS TRABAJADAS;HORAS BLANCO y notas al pie. Los conceptos adicionales se agregan como columnas con el nombre exacto del concepto configurado." },
    ],
    notas: [
      "Valores negativos en columnas de concepto: en la vista previa se invierte el tipo (HABER ↔ DEBE) con aviso; al confirmar se guarda el monto positivo con observación de signo invertido (no hay campo de tipo en ConceptoIngreso).",
      "Importes AR aceptados: número de Excel, $ 2.090.000,00, -$ 199.168,92, ($ 100,00) y $ - (cero). Texto no numérico se toma 0 con aviso, nunca NaN.",
      "Aportes, contribuciones y ganancias no se mapean: pertenecen al recibo blanco (D19).",
      "La importación no pisa valorHora/valorHoraManual existentes en HorasTrabajadas.",
    ],
  },
  {
    id: "auditoria",
    titulo: "Auditoría (ADMIN)",
    ruta: "/auditoria",
    queHace:
      "Consulta el registro de auditoría del sistema con filtros por actor (email), entidad, acción, rango de fechas y límite (100/200/500/1000), búsqueda libre, paginador y detalle JSON en modal. Solo visible/accesible para ADMIN.",
    impacto:
      "Es solo lectura y sirve para trazabilidad: no cambia datos. Registra inicios de sesión exitosos y fallidos, altas/ediciones/bajas lógicas de maestros, cargas del período, liquidaciones, pagos, notas/ajustes, reaperturas, cierre/reapertura de períodos, generación/consulta/descarga/envío de PDF, importaciones y exportaciones de reportes.",
    opciones: [
      { nombre: "Actor", detalle: "Email del usuario que realizó la acción (o el email intentado en un login fallido)." },
      { nombre: "Entidad", detalle: "Tipo de registro afectado: Liquidacion, Empleado, Gremio, ConceptoGremio, Periodo, Usuario, ReciboBlanco, HorasTrabajadas, ConceptoIngreso, MonotributoConfig, Aguinaldo, CategoriaMonotributo, Reporte, ImportacionPlanilla, etc." },
      { nombre: "Acción", detalle: "Texto que identifica la operación, por ejemplo crear_empleado, liquidar, pago_liquidacion, reabrir_liquidacion, cerrar_periodo, importar_planilla, exportar_reporte_csv. El filtro busca por coincidencia parcial." },
      { nombre: "Entidad ID", detalle: "Identificador del registro afectado (en la tabla y en el detalle; permite cruzar con el documento)." },
      { nombre: "Detalle", detalle: "JSON con datos relevantes (campos modificados, montos, filtros, cantidades). Se ve en el modal." },
    ],
    notas: [
      "Los usuarios USER no pueden ver esta pantalla ni consultar /api/auditoria (403).",
      "Si ves un error de permisos o un dato inesperado, filtrá por entidad y acción para reconstruir qué pasó.",
    ],
  },
  {
    id: "usuarios",
    titulo: "Usuarios (ADMIN)",
    ruta: "/usuarios",
    queHace:
      "Alta, edición, cambio de contraseña y baja lógica de usuarios del sistema con rol ADMIN o USER. Solo ADMIN puede entrar y operar esta pantalla.",
    impacto:
      "Define quién puede operar la aplicación y qué puede hacer: el email del usuario es el actor que queda en Auditoría. Los cambios de contraseña afectan el próximo login.",
    opciones: [
      { nombre: "Nombre", detalle: "Opcional, visible en la barra superior." },
      { nombre: "Email *", detalle: "Único y usado como usuario de login." },
      { nombre: "Contraseña *", detalle: "Obligatoria al crear (mínimo 6 caracteres). Al editar, si se deja vacía se conserva la contraseña actual." },
      { nombre: "Rol", detalle: "ADMIN: todo, incluye Usuarios, Auditoría, reabrir períodos y reabrir liquidaciones. USER: carga, importación, liquidación, PDF, pagos, notas, historial, reportes y ayuda; no administra usuarios ni auditoría ni reabre." },
      { nombre: "Activo", detalle: "Un usuario inactivo no puede iniciar sesión y su baja es lógica (Desactivar)." },
    ],
    notas: [
      "No se puede autodesactivar al último ADMIN activo: el sistema lo impide para no quedar bloqueado.",
      "La sesión usa JWT con vencimiento de 8 horas; 'Salir' borra el token del navegador.",
    ],
  },
  {
    id: "ayuda",
    titulo: "Ayuda (esta guía)",
    ruta: "/ayuda",
    queHace:
      "Reúne la guía de operación: qué hace cada pantalla, qué opciones tiene, cómo impacta cada dato en la liquidación y un paso a paso de cargas iniciales. Tiene buscador y accesos directos a cada pantalla.",
    impacto:
      "Es solo consulta. No modifica datos ni requiere permisos especiales (visible para ADMIN y USER).",
    opciones: [
      { nombre: "Buscador", detalle: "Filtra las secciones por texto libre (sin distinguir tildes/mayúsculas), incluyendo títulos, explicaciones, campos y notas." },
      { nombre: "Índice lateral", detalle: "Enlaces a Inicio rápido, Flujo de trabajo, Matriz de impacto, cada pantalla y Glosario." },
      { nombre: "Ir a la pantalla", detalle: "Cada sección tiene un botón para abrir directamente el menú correspondiente." },
    ],
    notas: ["Ante una duda de cálculo, revisá primero 'Cómo impacta en la liquidación' de la pantalla que estás usando y la Matriz de impacto."],
  },
];

export const GLOSARIO = [
  { termino: "Recibo blanco (NETO)", definicion: "Importe neto informado por el contador en el recibo legal. Se carga como INGRESO base del cálculo blue. Si existe, la antigüedad ya está incluida en ese NETO." },
  { termino: "Líquido real", definicion: "Resultado final del cálculo blue: suma de INGRESOS menos suma de EGRESOS. Es el NETO A COBRAR que se muestra en la boleta y el que define el saldo adeudado." },
  { termino: "Sueldo bruto", definicion: "Suma de todos los asientos INGRESO de la liquidación (incluye recibo blanco, conceptos HABER, horas en negro, aguinaldo, antigüedad y monotributo cuando corresponde)." },
  { termino: "Saldo adeudado", definicion: "Líquido real menos pagos registrados. Al quedar en cero, la liquidación pasa a CERRADO." },
  { termino: "HABER / DEBE", definicion: "HABER suma (INGRESO) y DEBE resta (EGRESO) del líquido real." },
  { termino: "ConceptoGremio", definicion: "Concepto del catálogo (plantilla) con tipo, fórmula y vínculos a gremios. Se aplica a un empleado/período creando un ConceptoIngreso." },
  { termino: "ConceptoIngreso", definicion: "Instancia del concepto aplicada a un empleado en un período (monto, cantidad, fórmula, origen MANUAL o IMPORTACION)." },
  { termino: "Asiento", definicion: "Cada línea concreta de la liquidación (código, concepto, tipo INGRESO/EGRESO, unidades, monto, saldo acumulado). Queda congelada al liquidar." },
  { termino: "Snapshot", definicion: "Fotografía JSON de la liquidación al momento de liquidar (empleado, período, antigüedad, líneas, totales, advertencias). El PDF y la reimpresión se generan desde acá sin recalcular." },
  { termino: "PENDIENTE / LIQUIDADO / CERRADO", definicion: "PENDIENTE: borrador editable/eliminable. LIQUIDADO: documento inmutable con asientos y snapshot. CERRADO: saldo cubierto con pagos; no admite más pagos ni reapertura." },
  { termino: "LIQUIDACION_FINAL", definicion: "Documento de baja (RENUNCIA/DESPIDO) con fecha de baja; convive con la LIQUIDACION mensual de mismo empleado y período y no modifica la ficha del empleado." },
  { termino: "Nota de crédito / débito / ajuste", definicion: "Documentos independientes para corregir: NOTA_CREDITO suma, NOTA_DEBITO resta, AJUSTE suma o resta según el signo del monto." },
  { termino: "Antigüedad", definicion: "Porcentaje anual del gremio aplicado sobre la base SUELDO. Solo se calcula automáticamente cuando NO hay recibo blanco; con recibo blanco ya está en el NETO." },
  { termino: "Horas en blanco", definicion: "Horas ya incluidas en el recibo blanco. Su default es Empleado.horasAnotadas. La diferencia contra horas trabajadas se valoriza al valor hora para el cálculo blue." },
  { termino: "Valor hora", definicion: "Base neta dividida por horas base. Base neta = NETO del recibo blanco o suma de conceptos HABER si no hay recibo. Puede fijarse manualmente (valorHoraManual)." },
  { termino: "Aguinaldo (SAC)", definicion: "Medio aguinaldo en junio y diciembre: 50% del NETO de recibo blanco más alto del semestre. Se puede cargar manual; 'Recalcular forzando' pisa el manual." },
  { termino: "Monotributo EMPRESA / EMPLEADO", definicion: "EMPRESA: genera ingreso y egreso por el mismo monto (neto 0). EMPLEADO: solo ingreso, suma al líquido real (la empresa le paga el monotributo)." },
  { termino: "Origen MANUAL / IMPORTACION", definicion: "Indica si el dato se cargó a mano en la app o vino de Importar planilla. Ambos se pueden editar mientras el período esté abierto." },
  { termino: "Período ABIERTO / CERRADO", definicion: "ABIERTO permite cargar, liquidar, pagar, ajustar e importar. CERRADO bloquea modificaciones y solo permite consultar, reportar y reimprimir PDF." },
  { termino: "D9", definicion: "Regla de confidencialidad: nunca se muestra nombre de empresa, logo, CUIT ni sucursal en pantallas, reportes, exportaciones ni PDF." },
];
