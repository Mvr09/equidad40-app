# Doctor's Care — Plataforma Clínica de Equidad Sanitaria
### Dossier Técnico · Hospital Universitario La Paz · v1.0

---

## Índice

1. [Identificación del Proyecto](#1-identificación-del-proyecto)
2. [El Problema](#2-el-problema)
3. [Viabilidad Técnica](#3-viabilidad-técnica)
4. [Viabilidad Legal y Ética](#4-viabilidad-legal-y-ética)

---

## 1. Identificación del Proyecto

### 1.1 Nombre y naturaleza

**Doctor's Care** es una plataforma clínica de apoyo a la decisión médica orientada a la equidad sanitaria. Su propósito es hacer visible, cuantificable y accionable la desigualdad en el acceso a la atención hospitalaria, de forma que el clínico pueda incorporar criterios de equidad social en sus decisiones de priorización sin sustituir en ningún caso el juicio médico.

El sistema se articula alrededor de un índice propio —el **IET-P** (Índice de Equidad de Trayectorias del Paciente)— que integra la carga clínica objetiva de cada paciente con sus barreras estructurales de acceso: vulnerabilidad socioeconómica, distancia geográfica, ausencia de transporte, cuidador o barrera idiomática, y contexto de ruralidad. El resultado es una reordenación del listado de pacientes que prioriza no solo a quien más lo necesita clínicamente, sino a quien tiene menos capacidad de recibir atención de manera autónoma.

### 1.2 Institución promotora

| Campo | Valor |
|---|---|
| **Centro hospitalario** | Hospital Universitario La Paz (Madrid) |
| **Ámbito de aplicación** | Atención especializada ambulatoria y hospitalización programada |
| **Perfil de usuario principal** | Médico especialista, médico de familia coordinador, enfermería de gestión de casos |
| **Entorno tecnológico** | Aplicación web SPA (Single Page Application), compatible con cualquier navegador moderno sin instalación adicional |

### 1.3 Alcance funcional

La plataforma cubre cinco áreas funcionales diferenciadas:

| Módulo | Descripción |
|---|---|
| **Dashboard** | Vista ejecutiva diaria: consultas activas, pendientes de revisión, lista de alta prioridad, contador de revisados. Paneles desplegables de acceso rápido. |
| **Perfil de Paciente** | Historia clínica estructurada con historial médico editable, citas paginadas, medicación activa, alergias, mapa corporal interactivo, indicadores IET-P y perfil de barreras. |
| **Tabla de Pacientes** | Listado completo paginado (15 filas/página) con ranking de equidad, desplazamiento de posición, filtros y búsqueda en tiempo real. |
| **Analítica Poblacional** | Cuatro sub-módulos de análisis estadístico: Visión General, Equidad, Clústeres y Correlaciones. |
| **Modo Comparación** | Vista en paralelo de hasta 3 perfiles de paciente para contraste directo de indicadores. |

### 1.4 Versión y estado de desarrollo

- **Versión actual:** 1.0.0 — Prototipo funcional con datos sintéticos
- **Estado:** Demo operativa · pendiente de integración con HIS (Hospital Information System) real
- **Datos:** Totalmente sintéticos, generados deterministamente mediante PRNG con semilla fija. Ningún dato corresponde a personas reales.

---

## 2. El Problema

### 2.1 Contexto epidemiológico y social

El sistema sanitario español garantiza constitucionalmente la universalidad del acceso a la atención médica. Sin embargo, la universalidad formal no implica igualdad real en el acceso efectivo. La literatura científica internacional y los informes nacionales del Ministerio de Sanidad y el Observatorio de Salud del SNS documentan de manera reiterada que factores estructurales —no clínicos— determinan de forma significativa la capacidad de un paciente para recibir atención en tiempo y forma adecuados.

Entre estos factores destacan:

- **Vulnerabilidad socioeconómica:** Los pacientes con renta baja, empleo precario o situación de exclusión presentan mayores tasas de abandono del seguimiento, incumplimiento terapéutico y retraso diagnóstico, incluso cuando tienen acceso formal al sistema.
- **Ruralidad:** La dispersión geográfica en entornos rurales supone una barrera de acceso silenciosa. Un paciente a 80 km del hospital con patología crónica compleja es clínicamente equivalente a un paciente urbano, pero su trayectoria asistencial es estructuralmente diferente.
- **Ausencia de cuidador:** En población anciana o con discapacidad, la ausencia de red de apoyo informal multiplica el riesgo de no acudir a revisiones, de descompensación y de hospitalización evitable.
- **Barreras idiomáticas:** La población inmigrante con competencia lingüística limitada experimenta infradiagnóstico sistemático, consentimientos informados mal comprendidos y menor adherencia a planes terapéuticos.
- **Transporte:** La dependencia del transporte público en zonas con baja cobertura, especialmente para pacientes mayores o con movilidad reducida, se traduce directamente en citas no atendidas y seguimientos incompletos.

### 2.2 El problema en el flujo clínico habitual

El clínico que atiende en consulta dispone de información clínica estructurada (diagnósticos, analíticas, informes previos) pero rara vez tiene visibilidad sobre el contexto social y geográfico del paciente. Las listas de espera se ordenan habitualmente por criterios clínicos puros o, directamente, por orden cronológico de petición. Esto genera una paradoja silenciosa: **el paciente más vulnerable es frecuentemente el que tiene menos capacidad de reclamar atención**, de acudir a urgencias como alternativa, de buscar una segunda opinión o de gestionar burocráticamente su proceso asistencial.

El resultado es una deuda asistencial invisible que se acumula en los estratos más frágiles de la población:

- Pacientes con pluripatología crónica, alta vulnerabilidad social y lejanía geográfica que permanecen en posiciones medias o bajas de las listas de priorización.
- Seguimientos interrumpidos no registrados como tales en el sistema, sino como "no presentaciones".
- Descompensaciones que derivan en urgencias o ingresos evitables, con el coste humano y económico que ello implica.

### 2.3 La oportunidad que no se está aprovechando

Los hospitales ya disponen, en distintos sistemas de información, de los datos necesarios para detectar y corregir estas inequidades: datos de filiación, distancia domicilio-centro, información socioeconómica de zona censal, registros de cuidadores, idioma declarado. El problema es que esos datos **no están integrados** en la herramienta que el clínico usa en consulta, y aunque lo estuvieran, no hay ningún mecanismo que los traduzca en una priorización accionable en tiempo real.

Doctor's Care resuelve exactamente este vacío.

### 2.4 La solución propuesta

El sistema propone un modelo de tres capas:

**Capa 1 — Medición.** Se calculan tres índices complementarios para cada paciente:
- **IC (Índice de Carga):** Cuantifica la complejidad clínica objetiva del paciente. Integra número de condiciones activas, cronicidad, grado de control y necesidad de recursos especializados.
- **IS (Índice de Soporte):** Evalúa la red de soporte externo del paciente: cuidador disponible, transporte propio, ausencia de barrera idiomática, nivel educativo.
- **IBE (Índice de Barreras de Equidad):** Sintetiza el conjunto de obstáculos estructurales que dificultan el acceso efectivo a la atención: vulnerabilidad social, distancia, ruralidad, tiempo de desplazamiento.

**Capa 2 — Integración.** El **IET-P** combina estas tres dimensiones en un único índice continuo mediante una función paramétrica que pondera la carga clínica y penaliza la capacidad de acceso:

```
IET-P = IC_base + Δ_equidad
Δ_equidad = f(IBE, IS, vulnerabilidad, distancia, barreras_acceso)
```

El delta de equidad puede ser positivo (el paciente sube en el ranking respecto a su posición clínica pura) o negativo. Su magnitud refleja cuánto se corrige la priorización por razones estructurales.

**Capa 3 — Acción.** El sistema traduce el IET-P en:
- Un **ranking de revisión** reordenado (distinto del ranking clínico puro) con visualización del desplazamiento de posición.
- Una **ruta recomendada** de atención (urgente, preferente, ordinaria, seguimiento) que puede diferir de la ruta base por motivos de equidad.
- **Cohortes clínicas** que agrupan automáticamente a los pacientes según su perfil de riesgo-equidad, para intervenciones dirigidas.
- **Acciones descriptivas** sugeridas: contacto proactivo, coordinación con trabajo social, transporte sanitario no urgente, intérprete, etc.

### 2.5 Impacto esperado

| Dimensión | Impacto previsto |
|---|---|
| **Clínico** | Reducción de descompensaciones evitables en pacientes crónicos vulnerables |
| **Social** | Visibilidad y corrección activa de las inequidades de acceso |
| **Operativo** | Priorización más justa y documentada, trazable y auditable |
| **Económico** | Reducción de urgencias y reingresos por seguimiento inadecuado |
| **Legal** | Soporte documental de la equidad en la toma de decisiones clínicas |

---

## 3. Viabilidad Técnica

### 3.1 Arquitectura general

Doctor's Care es una **Single Page Application (SPA)** construida en React 18, escrita íntegramente en TypeScript estricto, empaquetada con Vite 7 y estilizada con Tailwind CSS v4. La aplicación es completamente **stateless en el frontend**: no requiere base de datos propia, no realiza llamadas a APIs externas en su versión de demostración, y puede desplegarse como un conjunto de archivos estáticos servidos desde cualquier CDN o servidor web convencional.

En un entorno de producción, la capa de datos sería sustituida por un conector al HIS hospitalario (HL7 FHIR, REST o SOAP según el sistema) sin modificar la interfaz.

### 3.2 Stack tecnológico

| Capa | Tecnología | Versión | Justificación |
|---|---|---|---|
| **Framework UI** | React | 18.x | Estándar de facto para SPAs complejas; ecosistema maduro, tipado excelente con TypeScript |
| **Lenguaje** | TypeScript | 5.x (strict) | Seguridad de tipos en tiempo de compilación; essential en entornos clínicos donde los errores tienen coste real |
| **Build tool** | Vite | 7.x | HMR instantáneo en desarrollo; build de producción optimizado con tree-shaking y code splitting |
| **Estilos** | Tailwind CSS | 4.x | Sistema de diseño utilitario con variables CSS personalizadas (`@theme`); sin dependencia de hojas de estilo externas |
| **Gráficos** | Plotly.js | 2.x | Librería de visualización científica con soporte nativo para heatmaps, scatter plots, box plots y series temporales; compatible con exportación SVG/PNG |
| **Iconografía** | Lucide React | latest | Set de iconos SVG coherente y accesible |
| **Portales React** | `react-dom/createPortal` | — | Renderizado de modales directamente en `document.body` para evitar problemas de stacking context con CSS transforms |

### 3.3 Estructura de ficheros

```
equidad40-app/
├── public/
│   ├── hospital-logo.svg          # Logo Hospital Universitario La Paz
│   ├── doctors-care-logo.svg      # Logo del producto
│   └── data/                      # CSVs sintéticos (pacientes, clústeres, correlaciones)
├── src/
│   ├── components/
│   │   ├── LoginScreen.tsx         # Pantalla de autenticación
│   │   ├── PatientProfile.tsx      # Vista completa de perfil de paciente (~900 líneas)
│   │   ├── PatientTable.tsx        # Tabla paginada con ranking y smart pagination
│   │   ├── SafePlot.tsx            # Wrapper Plotly con fondo transparente y defaults clínicos
│   │   └── BodyMap.tsx             # Mapa corporal interactivo SVG
│   ├── pages/
│   │   ├── Overview.tsx            # Analítica: visión general poblacional
│   │   ├── Equity.tsx              # Analítica: equidad y delta de ranking
│   │   ├── Clusters.tsx            # Analítica: perfiles de clúster
│   │   └── Correlations.tsx        # Analítica: correlaciones de Spearman + heatmap
│   ├── lib/
│   │   ├── mockData.ts             # Generador determinístico de datos sintéticos (PRNG seeded)
│   │   └── format.ts               # Utilidades de formateo numérico
│   ├── types.ts                    # Tipos TypeScript globales (Patient, ClusterSummary, CorrelationPair)
│   ├── App.tsx                     # Componente raíz: navegación, estado global, layout
│   └── index.css                   # Variables CSS clínicas, keyframes, utilidades
```

### 3.4 Modelo de datos del paciente

Cada registro de paciente (`Patient`) contiene **73 campos tipados** organizados en cinco bloques funcionales:

#### Bloque 1 — Identificación y contexto geográfico-social
```typescript
paciente_id: string          // Identificador único
edad: number                 // Edad en años
sexo: string                 // M / F
territorio: string           // Territorio sanitario
centro: string               // Centro de referencia
ruralidad: string            // urbano / periurbano / rural / rural_remoto
nivel_educativo: string      // sin estudios / primaria / secundaria / universitario
```

#### Bloque 2 — Barreras de acceso
```typescript
vulnerabilidad_social: number        // Índice 0–100
banda_vulnerabilidad: string         // baja / media / alta / muy_alta
distancia_hospital_km: number        // Kilómetros desde domicilio
tiempo_desplazamiento_min: number    // Tiempo en transporte público
transporte_propio: string            // sí / no
cuidador_disponible: string          // sí / no / parcial
barrera_idiomatica: string           // sí / no
n_barreras_acceso: number            // Suma de barreras activas (0–5)
```

#### Bloque 3 — Índices clínicos y de equidad
```typescript
ic: number                           // Índice de Carga clínica (0–100)
ibe: number                          // Índice de Barreras de Equidad (0–100)
ie: number                           // Índice de Equidad combinado (0–100)
is: number                           // Índice de Soporte externo (0–100)
ietp_base_sin_delta: number          // IET-P sin ajuste de equidad
delta_equidad: number                // Corrección por barreras estructurales
ietp: number                         // IET-P final (ietp_base + delta)
banda_ietp_descriptiva: string       // muy_alta / alta / media / baja / muy_baja
```

#### Bloque 4 — Ranking y priorización
```typescript
rank_base_sin_delta: number          // Posición en ranking clínico puro
rank_ietp: number                    // Posición en ranking ajustado por equidad
rank_shift_equidad: number           // Desplazamiento: positivo = sube, negativo = baja
ruta_base_sin_delta: string          // Ruta sin ajuste
ruta_recomendada: string             // Ruta con ajuste de equidad
cambio_ruta_por_equidad: boolean     // Si la ruta cambió por criterios de equidad
motivos_delta_equidad: string        // Descripción textual de los motivos del delta
prioridad_relativa_mvp: string       // alta / media / baja
```

#### Bloque 5 — Cohortes, clúster y outliers
```typescript
cohorte_top_revision: boolean                    // En el top de revisión urgente
cohorte_cambio_por_equidad: boolean              // Pacientes cuya ruta cambió por equidad
cohorte_subida_ranking_equidad: boolean          // Suben significativamente con ajuste
cohorte_ic_alto_sin_ruta_prioritaria: boolean    // Carga alta pero sin prioridad asignada
cohorte_barreras_baja_prioridad: boolean         // Barreras altas con baja prioridad
cohorte_carga_social_alta: boolean               // Vulnerabilidad social muy elevada
cluster_perfil: number                           // ID de clúster (0–N)
cluster_label_descriptivo: string                // Etiqueta descriptiva del clúster
pca_x: number                                    // Coordenada PCA eje X
pca_y: number                                    // Coordenada PCA eje Y
pacientes_similares_top5: string                 // IDs de los 5 pacientes más similares
distancias_similares_top5: string                // Distancias en espacio de características
outlier_perfil: boolean                          // Si es un perfil atípico
outlier_score: number                            // Puntuación de outlier (Isolation Forest)
```

### 3.5 Módulos de analítica — descripción detallada

#### 3.5.1 Visión General (`Overview.tsx`)

Proporciona una fotografía estadística de la cohorte completa. Está orientada al médico jefe de servicio o al gestor clínico que necesita entender la distribución poblacional antes de intervenir.

**Visualizaciones incluidas:**

| Gráfico | Tipo | Variable(s) | Propósito |
|---|---|---|---|
| Distribución del IET-P | Histograma | `ietp` | Ver la forma de distribución del índice de equidad en la cohorte |
| IC vs IS (scatter) | Scatter plot coloreado | `ic`, `is`, `ietp` | Identificar pacientes con alta carga y bajo soporte como cuadrante de máximo riesgo |
| Distribución de edad | Barras por decenio | `edad` | Contexto demográfico de la cohorte |
| Ruralidad | Donut chart | `ruralidad` | Peso de los distintos contextos geográficos |
| IC vs IS con gradiente IET-P | Scatter con colorscale | `ic`, `is`, `ietp` | Tercera dimensión visual: el color codifica el índice de equidad integrado |
| InfoBox metodológica | Texto | — | Explicación del significado de cada indicador para el clínico no experto en estadística |

#### 3.5.2 Equidad (`Equity.tsx`)

Módulo central del sistema. Analiza cómo el ajuste de equidad modifica la priorización clínica y qué pacientes son los más beneficiados o perjudicados por ese ajuste.

**Visualizaciones incluidas:**

| Gráfico | Tipo | Variable(s) | Propósito |
|---|---|---|---|
| Vulnerabilidad vs IET-P (scatter) | Scatter coloreado por ruralidad | `vulnerabilidad_social`, `ietp`, `ruralidad` | Mostrar qué tan correlacionada está la vulnerabilidad con la prioridad final |
| Box plots del IET-P por banda | Box plot | `banda_ietp_descriptiva`, `ietp` | Distribución del índice dentro de cada categoría descriptiva |
| Top pacientes con mayor subida de ranking | Cards con indicadores | `rank_shift_equidad`, `ietp` | Identificar de un vistazo qué pacientes ganan más posiciones con el ajuste |
| Histograma del delta de equidad | Barras verde/rojo | `delta_equidad` | Distribución del ajuste: cuántos suben vs. cuántos bajan, y cuánto |
| InfoBox de equidad | Texto | — | Explicación del delta, la ruta recomendada y los criterios de ajuste |

#### 3.5.3 Clústeres (`Clusters.tsx`)

Analiza los perfiles de pacientes agrupados mediante algoritmos de clustering no supervisado (aplicados sobre las variables de carga, soporte y barrera). Permite diseñar intervenciones segmentadas por perfil poblacional.

**Visualizaciones incluidas:**

| Gráfico | Tipo | Variable(s) | Propósito |
|---|---|---|---|
| IET-P medio por clúster | Barras | `cluster_perfil`, `ietp_medio` | Comparar el nivel medio de prioridad entre grupos |
|% en top revisión por clúster | Barras | `cluster_perfil`, `pct_top_revision` | Qué clústeres concentran más casos urgentes |
| Distancia media por clúster | Barras | `cluster_perfil`, `distancia_media_km` | Perfil geográfico de cada grupo |
| Delta medio por clúster | Barras verde/rojo | `cluster_perfil`, `delta_medio` | Qué grupos se benefician más del ajuste de equidad |
| Scatter PCA | Scatter 2D coloreado | `pca_x`, `pca_y`, `cluster_perfil` | Visualización del espacio de características reducido (PCA): proximidad = similitud de perfil |
| Tabla de clústeres | Tabla con métricas | Todos los campos de `ClusterSummary` | Vista tabular detallada para inspección numérica |
| InfoBox metodológica | Texto | — | Qué significa cada clúster, cómo se calcularon, limitaciones del agrupamiento |

#### 3.5.4 Correlaciones (`Correlations.tsx`)

Analiza las asociaciones estadísticas entre variables del sistema mediante correlación de Spearman, que es robusta ante distribuciones no normales y relaciones no lineales, características habituales en datos clínicos.

**Visualizaciones incluidas:**

| Gráfico | Tipo | Variable(s) | Propósito |
|---|---|---|---|
| Top 30 asociaciones | Barras verde/rojo | `variable_1`, `variable_2`, `correlacion_spearman` | Ordenado por valor absoluto; visión rápida de las relaciones más fuertes |
| Asociaciones positivas | Barras horizontales (verde) | Variables con `correlacion > 0` | Variables que se mueven en el mismo sentido |
| Asociaciones negativas | Barras horizontales (rojo) | Variables con `correlacion < 0` | Variables que se mueven en sentido opuesto |
| Mapa de calor (heatmap) | Heatmap Plotly con colorscale | Top 12 variables más correlacionadas | Vista matricial de todas las asociaciones cruzadas; permite detectar redundancia y colinealidad |
| Tabla de correlaciones | Tabla ordenable | `variable_1`, `variable_2`, `correlacion_spearman`, `abs_correlacion` | Referencia numérica exacta |
| InfoBox metodológica | Texto | — | Advertencia explícita: correlación ≠ causalidad; cómo interpretar estos datos clínicamente |

### 3.6 Componente PatientProfile — capacidades clínicas

El perfil individual del paciente es el componente más completo de la plataforma. Sus capacidades son:

#### Historia clínica estructurada
- **Datos de identificación** (3 niveles de detalle): datos primarios siempre visibles, secundarios desplegables, datos completos en modo expansión total.
- **Historial médico editable:** cada condición es un `ConditionItem` expansible con nombre, CIE-10, estado (activo/controlado/resuelto), descripción clínica, medicación activa, observaciones, próxima revisión, especialista responsable y órganos afectados.
- **Añadir condiciones:** modal con portal React, campos para nombre, CIE-10, estado, fecha de inicio y descripción libre.
- **Eliminar condiciones:** botón de eliminación por condición individual, sin confirmación (reversible mediante recarga si no hay persistencia activa).
- **Edición in-situ:** todos los campos de cada condición son editables directamente en el componente expandido, sin salir de la vista.

#### Gestión de citas
- **Visualización paginada:** 4 citas por página con controles de navegación prev/next y contador `página/total`.
- **Nueva cita:** modal con portal, campos para fecha, tipo, médico, especialidad, resultado, estado y condición relacionada.
- **Edición de cita:** abre el mismo modal pre-relleno con los datos existentes.
- **Eliminación de cita:** botón "Eliminar cita" dentro del modal de edición; elimina y reestablece la paginación al inicio.

#### Indicadores IET-P
- Panel de métricas con IC, IS, IBE, IET-P base, delta y IET-P final.
- Visualización del desplazamiento de ranking con badge color (verde = sube, rojo = baja).
- Ruta recomendada con indicador de cambio por equidad.
- Motivos del delta en lenguaje natural.

#### Pacientes similares
- Los 5 pacientes más similares calculados por distancia euclidiana en el espacio de características (variables normalizadas).
- Visualización de distancia y perfil resumido; clic para abrir el perfil directamente.
- Modo comparación: drag & drop o clic para añadir hasta 2 pacientes adicionales en vista paralela.

#### Mapa corporal interactivo
- SVG anatómico con 12 regiones orgánicas.
- Cada órgano se colorea según el estado de la condición médica asociada: rojo = activo, ámbar = controlado, verde = resuelto.
- Sin condición: color neutro. Clic en órgano: destaca la condición relacionada.

#### Estado de revisión
- Toggle ○/✓ por paciente, persistente durante toda la sesión de trabajo.
- El estado se sincroniza con los paneles del dashboard (Consultas hoy, Pendientes de revisión) y con el contador "Revisados hoy" del dashboard principal.

### 3.7 Sistema de autenticación

La versión demo incluye una pantalla de login con:
- Credenciales hardcodeadas (`Elena Martín` / `médico1234`) — en producción se reemplaza por integración con el IdP hospitalario (LDAP/AD, SAML 2.0 u OAuth 2.0).
- Simulación de latencia de red (600ms) para comportamiento realista.
- Toggle de visibilidad de contraseña.
- Control de error con mensaje contextualizado.
- Modal de confirmación de cierre de sesión (`¿Cerrar sesión?`) para evitar cierres accidentales.

### 3.8 Decisiones de arquitectura relevantes

#### React Portals para modales
Todos los modales (`AppointmentModal`, `NewConditionModal`, modal de logout) se renderizan mediante `createPortal(content, document.body)`. Esto es necesario porque los componentes padres utilizan `transform` CSS para animaciones (`animate-fade-slide`), lo que crea un nuevo stacking context que impide que `position: fixed` se ancle al viewport. El portal escapa completamente de este contexto.

#### Estado global en App.tsx
El estado de revisión de pacientes (`Set<string>`), el estado de los paneles del dashboard (`isConsultasOpen`, `isPendientesOpen`) y el estado de autenticación (`isLoggedIn`) se mantienen en `App.tsx` para persistir a través de cambios de vista. Los componentes de página se desmontan al navegar, pero el estado de nivel superior no se pierde.

#### Paginación inteligente (smart pagination)
La función `pagItems(cur, total): (number | "…")[]` implementa paginación con elipsis:
- Siempre muestra primera y última página.
- Muestra ±1 página alrededor de la página actual.
- Inserta `"…"` donde hay salto, evitando mostrar todos los números cuando hay muchas páginas.

#### Datos determinísticos
El generador de datos mock usa una función PRNG (Pseudo-Random Number Generator) con semilla fija basada en el `paciente_id`. Esto garantiza que los datos sean siempre los mismos entre sesiones, lo cual es crítico para que la demo sea reproducible y para que los tests sean estables.

### 3.9 Requisitos de infraestructura

| Entorno | Requisitos mínimos |
|---|---|
| **Desarrollo** | Node.js ≥ 18, npm ≥ 9 |
| **Producción (demo)** | Servidor HTTP estático (Nginx, Apache, Vercel, Azure Static Web Apps, etc.) |
| **Producción (real)** | + Backend API RESTful o FHIR R4 con autenticación OAuth 2.0 / SAML 2.0 |
| **Navegador** | Chrome ≥ 110, Firefox ≥ 110, Edge ≥ 110, Safari ≥ 16 |
| **Pantalla recomendada** | ≥ 1280px de ancho (diseño responsive hasta ~360px, optimizado para escritorio clínico) |

### 3.10 Comandos de desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo con HMR
npm run dev

# Compilación de producción
npm run build

# Verificación de tipos TypeScript (cero errores)
npx tsc --noEmit

# Vista previa del build de producción
npm run preview
```

---

## 4. Viabilidad Legal y Ética

### 4.1 Marco normativo aplicable

El desarrollo y despliegue de una plataforma clínica de apoyo a la decisión que procesa datos de pacientes está sujeto a un conjunto denso de normativa europea, española y sectorial que debe evaluarse en su integralidad.

#### 4.1.1 Reglamento General de Protección de Datos (RGPD) — Reglamento UE 2016/679

Es la norma de referencia en materia de protección de datos personales en la Unión Europea. Su aplicación a este proyecto es directa e ineludible.

**Datos de categoría especial (art. 9 RGPD):** Los datos de salud son explícitamente datos de categoría especial, cuyo tratamiento está prohibido con carácter general salvo que concurra alguna de las excepciones del art. 9.2. En el ámbito sanitario, las bases jurídicas aplicables son:
- **Art. 9.2.h:** Tratamiento necesario para fines de medicina preventiva o laboral, diagnóstico médico, prestación de asistencia sanitaria o tratamiento o gestión de sistemas y servicios de asistencia sanitaria, sobre la base del Derecho de la UE o de un Estado miembro.
- **Art. 9.2.i:** Tratamiento necesario por razones de interés público en el ámbito de la salud pública.

**Principios clave (art. 5 RGPD) que deben estar garantizados:**

| Principio | Aplicación al proyecto |
|---|---|
| **Licitud, lealtad y transparencia** | El paciente debe saber qué datos se procesan y con qué fin. Los indicadores IET-P deben explicarse en la información al paciente. |
| **Limitación de la finalidad** | Los datos clínicos no pueden usarse para finalidades distintas (p.ej. seguros, recursos humanos). El sistema debe tener controles técnicos que lo impidan. |
| **Minimización de datos** | Solo deben procesarse los datos estrictamente necesarios para calcular los índices. Datos como nombre, dirección exacta o número de teléfono no son necesarios para el IET-P. |
| **Exactitud** | Los datos en los que se basan los índices deben ser actualizables y corregibles. El sistema de edición de historial médico cubre esto. |
| **Limitación del plazo de conservación** | Debe definirse una política de retención de datos alineada con los plazos de la historia clínica (mínimo 5 años desde el último acto asistencial, según Ley 41/2002). |
| **Integridad y confidencialidad** | Cifrado en tránsito (TLS 1.3) y en reposo, control de acceso basado en roles (RBAC), registro de auditoría de accesos. |

**Evaluación de Impacto en Protección de Datos (EIPD / DPIA, art. 35 RGPD):** Es **obligatoria** para este tipo de sistema. El art. 35 exige EIPD cuando el tratamiento "implica una evaluación sistemática y exhaustiva de aspectos personales de personas físicas que se base en un tratamiento automatizado, como la elaboración de perfiles, y sobre cuya base se tomen decisiones que produzcan efectos jurídicos en dichas personas o que les afecten significativamente de modo similar." El IET-P es un sistema de elaboración de perfiles con impacto en decisiones sanitarias, por lo que la EIPD es preceptiva antes del despliegue.

#### 4.1.2 Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD)

Norma española de transposición y desarrollo del RGPD. Aspectos relevantes:

- **Art. 26:** Tratamiento de datos de salud. Reitera la obligación de que el responsable del tratamiento en el ámbito sanitario sea una entidad de derecho público o privado autorizada.
- **Delegado de Protección de Datos (DPD/DPO):** Los hospitales públicos están obligados a designar DPD (art. 34 LOPDGDD). Cualquier nuevo sistema de tratamiento debe ser notificado y evaluado por el DPD antes de su puesta en producción.
- **Registro de Actividades de Tratamiento (RAT, art. 30 RGPD):** El hospital debe registrar este nuevo tratamiento en su RAT con todos los campos requeridos.

#### 4.1.3 Ley 41/2002, básica reguladora de la autonomía del paciente y de derechos y obligaciones en materia de información y documentación clínica

- **Historia clínica:** El sistema gestiona información que forma parte de la historia clínica del paciente. El art. 15 establece el contenido mínimo de la historia clínica; los datos del IET-P, si se incorporan a la historia, deben cumplir con estos requisitos.
- **Acceso del paciente (art. 18):** El paciente tiene derecho de acceso a su historia clínica. Si el IET-P y los índices derivados se almacenan en la historia, el paciente puede solicitar acceso y explicación.
- **Custodia:** La custodia de la historia clínica es responsabilidad del centro hospitalario.

#### 4.1.4 Reglamento (UE) 2024/1689 — Ley de Inteligencia Artificial (AI Act)

En vigor desde agosto de 2024, con aplicación progresiva hasta 2027. Doctor's Care, en la medida en que utiliza modelos de puntuación, ranking y clustering para influir en decisiones clínicas, debe analizarse a la luz de esta norma.

**Clasificación de riesgo:** Los sistemas de IA destinados a asistir en decisiones clínicas o de gestión sanitaria están clasificados como **sistemas de alto riesgo** (Anexo III, punto 5.a del AI Act). Esto implica:

| Obligación | Contenido |
|---|---|
| **Sistema de gestión de riesgos** | Proceso continuo de identificación, análisis y mitigación de riesgos durante todo el ciclo de vida |
| **Gobernanza de datos** | Prácticas de gestión de datos de entrenamiento, validación y test que garanticen la representatividad y ausencia de sesgos |
| **Documentación técnica** | Documentación exhaustiva del sistema antes de la puesta en servicio (este mismo dossier es parte de ella) |
| **Registro automático de eventos** | El sistema debe mantener logs que permitan trazabilidad de sus decisiones |
| **Transparencia** | El sistema debe ser explicable al clínico. Los motivos del delta de equidad y las cohortes cumplen parcialmente este requisito. |
| **Supervisión humana** | El sistema **nunca** puede tomar decisiones autónomas. El clínico debe poder anular cualquier sugerencia. Esta es la filosofía explícita del IET-P: es una herramienta de apoyo, no de sustitución. |
| **Exactitud, solidez y ciberseguridad** | El sistema debe especificar métricas de exactitud y demostrar robustez ante datos incompletos o erróneos. |
| **Registro en base de datos EU** | Los proveedores de sistemas de IA de alto riesgo deben registrar el sistema en la base de datos europea de IA antes de comercializarlo. |

**Prohibición de scoring social:** El art. 5 del AI Act prohíbe los sistemas de IA que realicen "puntuación social" por parte de autoridades públicas. Es crucial que el IET-P esté diseñado, documentado y comunicado como herramienta de equidad sanitaria (corrección de desigualdades) y nunca como sistema de valoración general de personas. La distinción es jurídica y sustantiva.

#### 4.1.5 Normativa sectorial sanitaria española

- **Real Decreto 1093/2010:** Sobre el conjunto mínimo de datos de los informes clínicos en el SNS. Los indicadores IET-P deben ser compatibles con los estándares de interoperabilidad del SNS.
- **Estrategia de Salud Digital del SNS (2022-2026):** El proyecto es coherente con los ejes estratégicos de digitalización clínica, interoperabilidad y uso secundario de datos de salud para mejora de la equidad.
- **Resolución de la Agencia Española de Protección de Datos (AEPD):** La AEPD ha publicado guías específicas sobre el uso de inteligencia artificial en el sector salud que deben consultarse antes del despliegue.

### 4.2 Análisis de riesgos legales específicos

#### Riesgo 1 — Discriminación algorítmica inversa
**Descripción:** El ajuste de equidad podría, en ciertos casos, reducir la priorización de pacientes sin barreras de acceso en favor de pacientes con más barreras, incluso cuando la carga clínica del primero es mayor.

**Mitigación:** El IET-P está diseñado como modulación, no como sustitución del criterio clínico. El delta tiene un techo paramétrico que impide que las barreras de acceso anulen completamente la urgencia clínica. El clínico siempre puede anular la sugerencia. La decisión final es y debe ser humana.

#### Riesgo 2 — Sesgo en los datos de entrenamiento / cálculo
**Descripción:** Si los datos históricos usados para calibrar los parámetros del IET-P reflejan desigualdades previas del sistema, el modelo puede perpetuar esas desigualdades en lugar de corregirlas.

**Mitigación:** Auditoría periódica del modelo con métricas de equidad (fairness metrics) por grupos protegidos: sexo, edad, origen, territorio. Reentrenamiento documentado con trazabilidad de versiones.

#### Riesgo 3 — Uso fuera del ámbito clínico
**Descripción:** Los datos del IET-P o los perfiles de vulnerabilidad podrían ser accedidos o utilizados por actores no clínicos (administración, seguros, etc.).

**Mitigación:** Control de acceso basado en roles (RBAC) estricto. Los indicadores de vulnerabilidad no deben ser visibles fuera del módulo clínico. Auditoría de accesos con alertas ante patrones anómalos.

#### Riesgo 4 — Responsabilidad por decisiones asistidas
**Descripción:** Si un médico sigue la recomendación del IET-P y el resultado clínico es adverso, podría existir debate sobre si la herramienta contribuyó al daño.

**Mitigación:** Documentación explícita en el sistema y en la historia clínica de que el IET-P es herramienta de apoyo. El médico debe registrar su decisión clínica de forma independiente. Los informes del sistema deben incluir de forma prominente el disclaimer: *"Herramienta de apoyo a la decisión clínica. No sustituye el juicio médico."* (ya implementado en el footer de cada perfil de paciente).

#### Riesgo 5 — Derechos del paciente ante el perfilado automatizado
**Descripción:** El art. 22 RGPD otorga al interesado el derecho a no ser objeto de decisiones basadas exclusivamente en el tratamiento automatizado. Si el IET-P condicionara automáticamente la asignación de citas sin intervención humana, activaría este derecho.

**Mitigación:** El sistema está diseñado para que **ninguna decisión sea tomada automáticamente**. El IET-P es una sugerencia visible para el clínico, que mantiene en todo momento la capacidad de decisión. Esta garantía debe estar documentada en la EIPD y en la información al paciente.

### 4.3 Consideraciones éticas

#### Principio de beneficencia y no maleficencia
El sistema busca activamente reducir la inequidad en el acceso a la atención sanitaria. Este objetivo es éticamente robusto y coherente con los principios de la bioética médica. Sin embargo, la implementación debe ser cuidadosa para no generar nuevas formas de discriminación.

#### Principio de autonomía del paciente
El paciente debe ser informado de que existe un sistema de apoyo a la decisión que considera su contexto social, y debe tener la posibilidad de conocer y eventualmente cuestionar los datos sobre los que se basa su perfil de vulnerabilidad.

#### Principio de justicia
El IET-P es en sí mismo una expresión del principio de justicia distributiva en sanidad: a igual necesidad clínica, se prioriza a quien menos capacidad tiene de acceder autónomamente al sistema. Esta lógica es éticamente justificable y está alineada con la ética de la salud pública.

#### Transparencia algorítmica
El sistema no es una "caja negra". Los motivos del delta de equidad se muestran en lenguaje natural para cada paciente. El clínico puede inspeccionar y comprender por qué un paciente tiene un determinado IET-P. Esta transparencia es tanto un requisito ético como legal (AI Act).

### 4.4 Hoja de ruta para el cumplimiento normativo

Para la transición de demo a producción, se recomienda el siguiente proceso:

| Fase | Acción | Responsable | Plazo estimado |
|---|---|---|---|
| **Pre-despliegue** | Elaborar y completar la EIPD (art. 35 RGPD) | DPD hospitalario + equipo técnico | 2–3 meses |
| **Pre-despliegue** | Registrar el tratamiento en el RAT del hospital | DPD hospitalario | 1 semana |
| **Pre-despliegue** | Clasificar el sistema bajo el AI Act y preparar documentación técnica | Equipo técnico + legal | 2–3 meses |
| **Pre-despliegue** | Actualizar el documento de información al paciente mencionando el uso de herramientas de apoyo a la decisión | Dirección médica + legal | 1 mes |
| **Pre-despliegue** | Implementar RBAC, cifrado en reposo y auditoría de accesos en el backend | Equipo técnico | 2 meses |
| **Pre-despliegue** | Auditoría de sesgo del modelo IET-P con datos reales (piloto) | Equipo técnico + bioestadística | 3 meses |
| **Post-despliegue** | Monitorización continua del modelo y revisión semestral de la EIPD | DPD + equipo técnico | Continuo |
| **Post-despliegue** | Registro en base de datos EU de sistemas de IA de alto riesgo | Legal | Antes de comercialización |

---

## Notas finales

Este documento es parte de la documentación técnica del sistema Doctor's Care, versión 1.0. Todos los datos presentados en la demo son sintéticos y no corresponden a personas reales. El sistema está en fase de prototipo y no está autorizado para su uso en entornos clínicos reales hasta completar las fases de validación, auditoría y cumplimiento normativo descritas en la sección 4.

**Contacto técnico:** Hospital Universitario La Paz — Área de Innovación Digital  
**Entorno de demostración:** Usuario `Elena Martín` · Contraseña `médico1234`

---

*Doctor's Care — Plataforma Clínica de Equidad Sanitaria · Hospital Universitario La Paz · 2025*
