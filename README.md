# SkyPulse | Aplicación del Clima Inteligente

SkyPulse es una moderna e interactiva aplicación web del clima construida con un diseño premium *glassmorphic*. Consume los servicios públicos y gratuitos de **Open-Meteo API** para ofrecer pronósticos meteorológicos de 7 días para cualquier ciudad del mundo, incluyendo un sistema de caché inteligente offline, historial de búsquedas y una sección de favoritos.

---

## 🚀 Características Principales y Destacadas

1. **Autocompletado en Tiempo Real (Debounced Search)**:
   - Desplegable emergente que ofrece hasta 5 sugerencias de ciudades a medida que el usuario escribe, evitando búsquedas a ciegas.
2. **Geolocalización Automática por Defecto**:
   - Detecta la ubicación/ciudad actual del usuario (vía GPS del navegador o IP fallback) para mostrar su clima al abrir la aplicación.
3. **Recomendación Inteligente de Confort y Vestimenta**:
   - Asistente meteorológico que calcula si el usuario necesita llevar paraguas, protector solar, abrigo o ropa ligera según la temperatura, lluvia y velocidad del viento.
4. **Gráfico de Tendencia Térmica SVG de 7 Días**:
   - Gráfico de líneas y puntos interactivo que dibuja la progresión de temperaturas máximas y mínimas extendidas.
5. **Efectos Atmosféricos Animados de Partículas**:
   - Partículas CSS en el fondo que simulan gotas de lluvia cayendo o copos de nieve flotando según el clima actual de la ciudad consultada.
6. **Conversor de Unidades (°C / °F)**:
   - Interruptor dinámico para alternar entre grados Celsius y Fahrenheit instantáneamente, recordando la preferencia del usuario.
7. **Respaldo Inteligente ante Fallas de Red/API**:
   - Si la conexión falla o el servidor no responde, recupera y despliega automáticamente los datos de la última búsqueda válida guardada.
8. **Persistencia y Caché con TTL de 10 Minutos**:
   - Reduce peticiones API innecesarias guardando temporalmente los datos en `localStorage`.


---

## 🛠️ Tecnologías Utilizadas

- **Core**: HTML5 semántico y CSS3 nativo (sin frameworks/Tailwind para máximo rendimiento).
- **Lógica**: JavaScript ES6 moderno modular.
- **Servidor y Empaquetador**: [Vite](https://vitejs.dev/) para un desarrollo rápido y hot reload.
- **Testing**: [Vitest](https://vitest.dev/) y [Happy DOM](https://github.com/capricorn86/happy-dom) para simulación del entorno de navegación.

---

## 📂 Estructura del Código

- [`index.html`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/index.html) - Estructura semántica HTML5 y SEO.
- [`src/css/styles.css`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/css/styles.css) - Sistema de diseño premium, animaciones y temas del clima.
- [`src/js/api.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/js/api.js) - Conexión con las APIs de Open-Meteo y traducción de códigos WMO.
- [`src/js/storage.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/js/storage.js) - Lógica de base de datos local (`localStorage`), favoritos e invalidación de caché.
- [`src/js/ui.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/js/ui.js) - Manipulador del DOM y visualización de estados.
- [`src/js/main.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/js/main.js) - Orquestador y entry point de la aplicación.
- [`src/tests/api.test.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/tests/api.test.js) - Pruebas unitarias para el conversor de clima.
- [`src/tests/storage.test.js`](file:///c:/Users/rigob/OneDrive/Escritorio/clima/src/tests/storage.test.js) - Pruebas para la base de datos local y su ciclo de vida (TTL).

---

## ⚙️ Instalación y Ejecución

Sigue estos pasos en tu computadora para inicializar y levantar el proyecto:

### 1. Clonar o descargar el directorio de trabajo
Asegúrate de estar posicionado en el directorio raíz de la aplicación clima:
`c:\Users\rigob\OneDrive\Escritorio\clima`

### 2. Instalar Dependencias
Instala los paquetes necesarios de desarrollo (Vite, Vitest, Happy-DOM):
```bash
npm install
```

### 3. Levantar Servidor de Desarrollo
Inicia el entorno de ejecución local:
```bash
npm run dev
```
Abre la URL provista en tu navegador (por lo general, `http://localhost:5173`) para interactuar con la aplicación.

### 4. Ejecutar las Pruebas Unitarias
Para verificar que el código funciona y pasa las especificaciones:
```bash
npm run test
```

---

## 📝 Comentarios y Buenas Prácticas
Todo el código fuente contiene comentarios detallados en español explicando la justificación de los métodos, flujos de datos asíncronos y algoritmos implementados.
Los datos climáticos se obtienen en tiempo real de Open-Meteo, por lo que **no se requiere configurar claves de API (Keys)**, facilitando la portabilidad del sistema.
