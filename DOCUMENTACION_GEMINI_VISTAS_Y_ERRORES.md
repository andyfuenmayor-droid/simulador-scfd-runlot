# GUÍA MAESTRA PARA GEMINI: MEJORAS DE VISTAS, ARQUITECTURA Y AUDITORÍA DE ERRORES
## Simulador Ejecutivo SCFD / RUNLOT (SENIAT • CONALOT • IOBPAS)

> **Destinatario:** Asistente AI (Google Gemini / Antigravity) y Desarrolladores de Frontend/Fiscalidad.  
> **Propósito:** Guía de referencia rápida, estándares de diseño, mapa de vistas, reglas de negocio tributario-matemático y catálogo de prevención de errores al realizar mejoras visuales o funcionales.

---

## 1. Contexto Estratégico y Propósito del Sistema

El **Simulador SCFD / RUNLOT** es una plataforma web ejecutiva diseñada para demostrar en tiempo real ante la **Mesa Técnica del SENIAT, la CONALOT, Loterías Oficiales (IOBPAS) y Operadoras**, la viabilidad técnica, tributaria y operativa de la transición fiscal en Venezuela:

1. **De Base Imponible Facial Bruta (Providencia SNAT/2026/00093) a GGR (Gross Gaming Revenue):**  
   Demostrar que gravar el 100% de la venta bruta arruina a la cadena de comercialización (margen negativo de hasta -14,5%), mientras que gravar el **GGR (Venta - Premios Pagados)** bajo el estándar internacional **CIAT** garantiza la sostenibilidad del negocio y multiplica la recaudación efectiva del Estado.
2. **Operaciones por Cuenta de Terceros (Arts. 32 y 33 Providencia SNAT/2026/00093):**  
   Blindar contablemente a Taquillas y Comercializadoras para que el Reporte Z solo compute su comisión (ej. 2,5% IAE LOCAPTEM) y no la totalidad de las apuestas o premios captados.
3. **Aislamiento de los 2 Grandes Ecosistemas:**
   - **Modo 1: Lotería Tradicional:** Animalitos 38 figuras (`30x`, Payout 78,95%) y Triples 1.000 números (`600x`, Payout 60%).
   - **Modo 2: Rifas Ocasionales y Permanentes (Providencia CONALOT/P/2025-001):** Rifa de Triples (1.000 números a $30 USD) y Rifa Menor 4 Cifras (10.000 números a $5 USD) con premios mixtos: **Vehículo 0 Km (70% del Tiraje) + $1.000 USD Metálico** y retención del 16% IGF (Art. 18 SENIAT).

---

## 2. Estructura de Vistas y Componentes Clave

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # Login, sesión, control móvil
│   │   └── bcv/           # Tasa oficial BCV en vivo (ve.dolarapi.com + fallbacks)
│   ├── globals.css        # Estilos globales, variables de color y print styles
│   ├── layout.tsx         # Root layout con metadata y fuentes
│   ├── middleware.ts      # Verificación JWT, cookies httpOnly y control IP
│   └── page.tsx           # Dashboard principal, switch de ecosistema y tab router
├── components/
│   ├── Module1POS.tsx                     # Taquilla Modo 1: Lotería Tradicional
│   ├── Module1RifasPOS.tsx                # Taquilla Modo 2: Rifas Ocasionales/Permanentes
│   ├── Module2FinancialCalculator.tsx     # Router Nivel Financiero Lotería
│   ├── Module2RifasCalculatorView.tsx     # Calculadora Financiera de Rifas (Talonarios)
│   ├── Module3TelemetryConsole.tsx        # Consola de Telemetría SCFD / Logs JSON
│   ├── Module4Roadmap.tsx                 # Hoja de Ruta 180 Días
│   ├── Module4TributosEntes.tsx           # Router Tributario Lotería Tradicional
│   ├── Module4RifasTributosProyeccionView.tsx # Tributos y Proyecciones de Rifas (4 subcarpetas)
│   ├── Module5TransactionalHub.tsx        # Switch Transaccional / Redundancia IT
│   ├── ModuleMoneyRouteIGF.tsx            # Ruta del Dinero IGF 16% (5 estaciones)
│   ├── ModuleMoneyRouteRifasView.tsx      # Ruta del Dinero IGF específica para Rifas
│   ├── ModuleMoneyRouteConsolidadoView.tsx# Vista Consolidada de IGF
│   ├── PrizeWithholdingModal.tsx          # Modal Modelo 3 Liquidación Retención SENIAT
│   ├── SecurityGuard.tsx                  # Guardian de Seguridad y control de sesiones
│   ├── ThermalTickets.tsx                 # Boletos Térmicos 80 mm Tradicional (Lado a Lado)
│   └── ThermalTicketsRifas.tsx            # Boletos Térmicos 80 mm Rifas (5 cols, corte ✂)
├── lib/
│   ├── cryptoUtils.ts     # Generador HMAC-SHA256, hashing determinista, formateadores Bs/USD
│   └── jwtConfig.ts       # Secretos y configuración de sesión JWT
└── types/
    └── simulator.ts       # Definiciones TypeScript de apuestas, tirajes, lotería y rifas
```

---

## 3. Guía de Mejoras Visuales (UI/UX) y Estándares de Diseño

Al modificar o crear nuevas vistas, **Gemini debe cumplir estrictamente estas directrices**:

### 3.1. Identidad Visual y Código de Color Semántico
- **Lotería Tradicional (Modo 1):** Dominancia Azul / Cyan (`blue-500`, `blue-600`, `cyan-400`, `slate-900`).
- **Rifas (Modo 2):** Dominancia Púrpura / Violeta / Dorado (`purple-500`, `purple-600`, `amber-400`, `fuchsia-500`).
- **Estados Financieros y Acciones:**
  - `emerald-400 / emerald-500`: Ganancia neta, premios netos entregados, validaciones SCFD aprobadas (`✓ VALIDADO`).
  - `amber-400 / amber-500`: Tasa oficial BCV en vivo, advertencias de cuórum (Art. 20), alertas operativas.
  - `rose-400 / red-500`: Retenciones fiscales (16% IGF Art. 18 SENIAT), impuestos confiscatorios, bloqueos (`HTTP 403`).
  - `slate-950 / slate-900 / slate-800`: Contenedores ejecutivos oscuros con bordes sutiles de alto contraste.

### 3.2. Físico del Boleto Térmico de 80 mm (48 Columnas)
- **Fondo Puro:** Los boletos impresos (`ThermalTickets.tsx` y `ThermalTicketsRifas.tsx`) **NUNCA** deben tener fondo oscuro ni modo noche. Deben usar fondo blanco estricto `#ffffff`, texto `#020617` (slate-950), bordes dentados y línea de corte `✂`.
- **Ancho Estricto:** Diseñado en `font-mono` simulando papel térmico de 80 mm estándar (máximo `w-[360px]` a `w-[400px]` en visualización de escritorio o dos tickets lado a lado).
- **Estructura en 5 Columnas:** Para boletos de tirajes masivos, la tabla debe ser compacta:
  `OPCIÓN | PRECIO/APUEST | PREMIO BRUTO | RET. IGF 16% | NETO A COBRAR`
- **Sello Criptográfico SCFD:** Cada boleto debe incluir su hash HMAC-SHA256 visible y QR vectorial de validación.

### 3.3. Consistencia de la Tasa BCV en Tiempo Real
- Cada vista que exprese valores en Dólares ($) y Bolívares (Bs.) debe conectarse dinámicamente al endpoint `/api/bcv`.
- En caso de fallo o demora de red, se mantiene el fallback predeterminado con indicador visual de actualización manual.
- Las cifras en Bs. deben formatearse con `formatBs(val, 2)` o `formatIntBs(val)` de `@/lib/cryptoUtils`.

---

## 4. Matriz de Errores Comunes y Casos Límite a Evitar

| Error Potencial | Causa Típica | Regla de Oro para Gemini |
| :--- | :--- | :--- |
| **1. Contaminar estados entre Lotería y Rifas** | Usar multiplicadores de lotería (`600x`, `30x`) en Rifas, o mezclar `BetPlay` con `RafflePlayItem`. | Mantener separación estricta: Rifas es un juego cerrado (1.000 o 10.000 boletos) con premios en especie (Vehículo 70% + $1.000 USD metálico) regulado por CONALOT/P/2025-001. |
| **2. Reintroducir botones de emisión en Taquilla de Rifas** | Colocar botones para "Emitir más tirajes" o "Agregar boleto individual" en `Module1RifasPOS.tsx`. | **Prohibido:** En la taquilla de Rifas solo existe **un tiraje por tipo de sorteo** ya emitido y cargado por defecto. Toda multiplicación de tirajes, meses o proyecciones va en el **Módulo 4**. |
| **3. Reintroducir la Traba Operativa en la Taquilla** | Volver a poner el slider del 70% de venta (Arts. 20 y 25) en la taquilla de rifas. | El widget fue eliminado de la taquilla a solicitud expresa del usuario; ahora vive en `Module4RifasTributosProyeccionView.tsx` (Subcarpetas 2 y 3). |
| **4. Base Imponible errónea del IGF 16% (Art. 18 SENIAT)** | Calcular el 16% sobre el valor del boleto o sobre la venta bruta total. | **El 16% IGF se aplica ÚNICAMENTE sobre el Premio Bruto Ganador**. Venta = Fondo de Terceros (exento). |
| **5. Cálculos con Tasa BCV fija obsoleta** | Hardcodear `bcvRate = 40` o `bcvRate = 50`. | Utilizar siempre la tasa provista por el hook/estado del BCV (`bcvRate`) traída desde `/api/bcv`. |
| **6. Hidratación de React (Hydration Mismatch)** | Leer `localStorage`, `window.innerWidth` o fechas aleatorias en el renderizado inicial del servidor. | Usar `useEffect` con bandera `isMounted` o valores por defecto deterministas para evitar warnings de Next.js SSR. |
| **7. Sintaxis de comandos en Windows PowerShell** | Ejecutar comandos con encadenamiento `&&` (ej. `npm test && npm build`). | En PowerShell de Windows usar `;` o ejecutar comandos individuales. |
| **8. Olvidar sincronización Git y despliegue a Producción** | Dejar los cambios solo en local sin commitear, pushear o recargar el servidor. | Siempre realizar: `git add .`, `git commit`, `git push origin main; git push origin main:simulador`, y luego vía SSH compilar y recargar PM2 (`simulador-scfd`). |

---

## 5. Reglas de Negocio Tributario y Fórmulas Exactas

### 5.1. Lotería Tradicional (Animalitos y Triples)
- **Tiraje Animalitos:** 38 figuras. Venta Tiraje = $38 \times \text{Apuesta}$. Premio 1 Ganador = $30 \times \text{Apuesta}$ (Payout: 78,95%).
- **Tiraje Triples:** 1.000 combinaciones (000 al 999). Venta Tiraje = $1.000 \times \text{Apuesta}$. Premio 1 Ganador = $600 \times \text{Apuesta}$ (Payout: 60,00%).
- **Retención IGF 16%:** $\text{IGF} = \text{Premio Bruto} \times 0,16$. $\text{Neto a Pagar} = \text{Premio Bruto} \times 0,84$.
- **GGR (Gross Gaming Revenue):** $\text{Venta Bruta} - \text{Premios Pagados}$.

### 5.2. Rifas Ocasionales y Permanentes (Providencia CONALOT/P/2025-001)
- **Modalidad A (Triples 3 Cifras):** 1.000 boletos a $30 USD c/u $\rightarrow$ Emisión Total = **$30.000 USD**.
  - Premio Principal en Especie (70%): **Vehículo 0 Km valorado en $21.000 USD**.
  - Premios Secundarios en Metálico: **$1.000 USD** (Aproximaciones/Terminales).
  - Retorno Total Premios: **73,3%** ($22.000 USD).
- **Modalidad B (Rifa Menor 4 Cifras):** 10.000 boletos a $5 USD c/u $\rightarrow$ Emisión Total = **$50.000 USD**.
  - Premio Principal en Especie (70%): **Vehículo 0 Km valorado en $35.000 USD**.
  - Premios Secundarios en Metálico: **$1.000 USD**.
  - Retorno Total Premios: **72,0%** ($36.000 USD).
- **Retención IGF 16% en Rifas:**
  - **Premios en Metálico ($1.000 USD):** Se retiene en caja el 16% ($160 USD), entregando $840 USD netos al ganador.
  - **Premios en Especie (Vehículo):** El ganador debe enterar ante la Operadora el 16% de la factura comercial (ej. $21.000 \times 16\% = \$3.360$ USD) antes de la entrega formal para emitir el Comprobante Modelo 3 SENIAT y suscribir el Acta Notariada (Art. 25).
- **Cuórum de Venta Obligatorio (Art. 20):** Mínimo 70% de los boletos vendidos para efectuar el sorteo; de lo contrario la norma ordena suspender y reembolsar.
- **Traba Operativa (Art. 25):** Si el número ganador no fue vendido, la norma exige repetir el sorteo el mismo día, lo cual es de imposible cumplimiento cuando está anclado a sorteos oficiales únicos de Loterías (ej. Triple Táchira o Súper Gana).

---

## 6. Procedimiento para Implementar Mejoras de Vistas

Cuando el usuario pida modificar, embellecer o agregar componentes a una vista:

1. **Inspección de Estado Existente:** Revisar el archivo del componente y verificar qué props o funciones ya existen (no duplicar estados de `bcvRate`, `emittedTickets` o `playsByModality`).
2. **Edición Atómica:** Modificar exclusivamente el bloque solicitado mediante `edit_file`, preservando la estética moderna de Tailwind (dark mode prioritario, bordes con transparencias `border-slate-800`, tipografía `font-mono` para valores numéricos).
3. **Verificación de Tipos y Compilación:**
   ```bash
   npx tsc --noEmit
   npm run build
   ```
4. **Validación Visual:** Comprobar que no haya solapamiento de textos en pantallas móviles y que los valores en Bolívares y Dólares coincidan matemáticamente.
5. **Despliegue Continuo (Git + Servidor):**
   ```bash
   git add <archivos>
   git commit -m "feat/fix: descripcion del cambio"
   git push origin main; git push origin main:simulador
   ssh -o StrictHostKeyChecking=no root@67.205.150.98 "cd /var/www/simulador && git pull origin main && npm run build && pm2 reload simulador-scfd"
   ```
6. **Verificación HTTP:** Comprobar con curl que `https://simulador.site` retorne código `200 OK`.
