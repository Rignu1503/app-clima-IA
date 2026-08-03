import { getWeatherDescription } from './api.js';
import { isFavorite, getFavorites, getHistory, getTemperatureUnit } from './storage.js';

// --- SELECTORES DOM ---
const elements = {
  body: document.body,
  dashboard: document.getElementById('weather-dashboard'),
  emptyState: document.getElementById('empty-state'),
  loader: document.getElementById('loader'),
  cityName: document.getElementById('city-name'),
  cityCountry: document.getElementById('city-country'),
  currentTemp: document.getElementById('current-temp'),
  activeUnitLabel: document.getElementById('active-unit-label'),
  weatherDesc: document.getElementById('weather-desc'),
  weatherIconContainer: document.getElementById('weather-icon-container'),
  favoriteToggle: document.getElementById('favorite-toggle'),
  smartTipText: document.getElementById('smart-tip-text'),
  detailFeelsLike: document.getElementById('detail-feels-like'),
  detailHumidity: document.getElementById('detail-humidity'),
  detailUv: document.getElementById('detail-uv'),
  detailPrecipProb: document.getElementById('detail-precip-prob'),
  detailWind: document.getElementById('detail-wind'),
  detailPressure: document.getElementById('detail-pressure'),
  detailSunrise: document.getElementById('detail-sunrise'),
  detailSunset: document.getElementById('detail-sunset'),
  forecastGrid: document.getElementById('forecast-grid'),
  toastContainer: document.getElementById('toast-container'),
  favoritesBar: document.getElementById('favorites-bar'),
  searchHistory: document.getElementById('search-history'),
  suggestionsDropdown: document.getElementById('suggestions-dropdown'),
  cacheIndicator: document.getElementById('cache-indicator'),
  cacheIndicatorText: document.getElementById('cache-indicator-text'),
  tempChartContainer: document.getElementById('temp-chart-container'),
  weatherParticles: document.getElementById('weather-particles'),
  unitCBtn: document.getElementById('unit-c'),
  unitFBtn: document.getElementById('unit-f')
};


// --- MÉTODOS AUXILIARES ---

/**
 * Convierte grados Celsius a Fahrenheit si la unidad activa es 'F'
 * @param {number} celsius - Temperatura en C
 * @param {string} unit - 'C' o 'F'
 * @returns {number} Temperatura convertida redondeada
 */
export function formatTemp(celsius, unit = 'C') {
  if (celsius === null || celsius === undefined || isNaN(celsius)) return '--';
  const val = unit === 'F' ? (celsius * 9 / 5) + 32 : celsius;
  return Math.round(val);
}

/**
 * Obtiene el nombre del día en español para una fecha
 */
function getDayName(dateStr, isToday = false) {
  if (isToday) return 'Hoy';
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const date = new Date(dateStr + 'T00:00:00');
  return days[date.getDay()];
}

/**
 * Genera una recomendación inteligente de vestimenta/confort según el clima
 */
function getSmartWeatherTip(tempC, precip, wind, weathercode) {
  if (precip > 2 || (weathercode >= 51 && weathercode <= 82)) {
    return '☂️ Se esperan lluvias hoy. ¡Lleva un paraguas o chaqueta impermeable!';
  }
  if (tempC <= 5 || (weathercode >= 71 && weathercode <= 86)) {
    return '❄️ Clima gélido. Te recomendamos abrigarte bien con guantes y bufanda.';
  }
  if (tempC >= 28) {
    return '☀️ Día caluroso e intenso. Mantente bien hidratado y aplica protector solar.';
  }
  if (wind >= 30) {
    return '💨 Vientos fuertes en el área. Cuidado con abrigos sueltos y sombrillas.';
  }
  if (tempC >= 15 && tempC < 28) {
    return '🌱 Clima muy agradable y templado. Ideal para salir y caminar al aire libre.';
  }
  return '🧥 Temperatura fresca. Una chaqueta ligera o suéter será suficiente.';
}

/**
 * Muestra un mensaje flotante de tipo Toast
 */
export function showToast(message, type = 'info') {
  if (!elements.toastContainer) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  if (type === 'error') {
    icon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
  } else if (type === 'success') {
    icon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  }
  
  toast.innerHTML = `${icon}<span class="toast-message">${message}</span>`;
  elements.toastContainer.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/**
 * Controla el loader de carga
 */
export function toggleLoader(show) {
  if (show) {
    elements.loader.classList.remove('hidden');
    elements.dashboard.classList.add('hidden');
    elements.emptyState.classList.add('hidden');
  } else {
    elements.loader.classList.add('hidden');
  }
}

/**
 * Renderiza la lista desplegable de sugerencias de autocompletado
 */
export function renderSuggestions(suggestions, onSelectCityCallback) {
  const container = elements.suggestionsDropdown;
  if (!container) return;
  
  container.innerHTML = '';
  
  if (!suggestions || suggestions.length === 0) {
    container.classList.add('hidden');
    return;
  }
  
  suggestions.forEach(city => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    const region = city.admin1 ? `, ${city.admin1}` : '';
    item.innerHTML = `
      <span class="suggestion-name">${city.name}</span>
      <span class="suggestion-country">${city.country || ''}${region}</span>
    `;
    item.addEventListener('click', () => {
      container.classList.add('hidden');
      onSelectCityCallback(city);
    });
    container.appendChild(item);
  });
  
  container.classList.remove('hidden');
}

/**
 * Oculta las sugerencias de autocompletado
 */
export function hideSuggestions() {
  if (elements.suggestionsDropdown) {
    elements.suggestionsDropdown.classList.add('hidden');
  }
}

/**
 * Renderiza los botones de Favoritos
 */
export function renderFavorites(onSelectCityCallback, onRemoveFavoriteCallback) {
  if (!elements.favoritesBar) return;
  
  const favorites = getFavorites();
  elements.favoritesBar.innerHTML = '';
  
  if (favorites.length === 0) {
    elements.favoritesBar.innerHTML = '<span class="fav-empty">No hay favoritos</span>';
    return;
  }
  
  favorites.forEach(city => {
    const btn = document.createElement('button');
    btn.className = 'fav-btn';
    btn.innerHTML = `
      <span>★ ${city.name}</span>
      <svg class="fav-remove-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
    btn.addEventListener('click', (e) => {
      if (e.target.closest('.fav-remove-icon')) {
        e.stopPropagation();
        onRemoveFavoriteCallback(city.id);
      } else {
        onSelectCityCallback(city);
      }
    });
    elements.favoritesBar.appendChild(btn);
  });
}

/**
 * Renderiza el historial de búsquedas
 */
export function renderHistory(onSelectCityNameCallback) {
  if (!elements.searchHistory) return;
  
  const history = getHistory();
  elements.searchHistory.innerHTML = '';
  
  history.forEach(cityName => {
    const tag = document.createElement('button');
    tag.className = 'history-tag';
    tag.textContent = cityName;
    tag.addEventListener('click', () => onSelectCityNameCallback(cityName));
    elements.searchHistory.appendChild(tag);
  });
}

/**
 * Genera un gráfico de tendencia SVG para los 7 días
 */
function renderTemperatureChart(maxArr, minArr, dayLabels, unit) {
  const container = elements.tempChartContainer;
  if (!container) return;
  
  // Convertir valores según unidad actual
  const maxValues = maxArr.map(val => formatTemp(val, unit));
  const minValues = minArr.map(val => formatTemp(val, unit));
  
  const allValues = [...maxValues, ...minValues];
  const globalMax = Math.max(...allValues) + 2;
  const globalMin = Math.min(...allValues) - 2;
  const range = (globalMax - globalMin) || 1;
  
  const width = 800;
  const height = 160;
  const padding = 35;
  const stepX = (width - padding * 2) / (maxValues.length - 1);
  
  // Calcular puntos X, Y
  const getCoords = (arr) => arr.map((val, i) => {
    const x = padding + i * stepX;
    const y = height - padding - ((val - globalMin) / range) * (height - padding * 2);
    return { x, y, val };
  });
  
  const maxPoints = getCoords(maxValues);
  const minPoints = getCoords(minValues);
  
  const buildPath = (pts) => pts.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  
  let svgHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="temp-svg-chart">
      <!-- Línea Máxima -->
      <path d="${buildPath(maxPoints)}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <!-- Línea Mínima -->
      <path d="${buildPath(minPoints)}" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>
  `;
  
  // Dibujar puntos y etiquetas de valor
  maxPoints.forEach((p, i) => {
    svgHTML += `
      <circle cx="${p.x}" cy="${p.y}" r="5" fill="#f59e0b" />
      <text x="${p.x}" y="${p.y - 10}" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">${p.val}°</text>
      
      <circle cx="${minPoints[i].x}" cy="${minPoints[i].y}" r="4" fill="#38bdf8" />
      <text x="${minPoints[i].x}" y="${minPoints[i].y + 18}" fill="#94a3b8" font-size="11" text-anchor="middle">${minPoints[i].val}°</text>

      <text x="${p.x}" y="${height - 5}" fill="#64748b" font-size="11" text-anchor="middle">${dayLabels[i]}</text>
    `;
  });
  
  svgHTML += `</svg>`;
  container.innerHTML = svgHTML;
}

/**
 * Renderiza partículas atmosféricas y animaciones de fondo (Sol, Lluvia, Nubes, Tormenta, Nieve)
 * de forma sutil en z-index 0 para no interferir con la legibilidad de la información.
 */
function renderWeatherParticles(themeClass) {
  const container = elements.weatherParticles;
  if (!container) return;
  
  container.innerHTML = '';
  
  if (themeClass === 'weather-sunny') {
    // Sol radiante en el fondo
    const flare = document.createElement('div');
    flare.className = 'sun-flare';
    const ray = document.createElement('div');
    ray.className = 'sun-ray';
    container.appendChild(flare);
    container.appendChild(ray);
  } else if (themeClass === 'weather-rainy') {
    // Lluvia sutil
    for (let i = 0; i < 35; i++) {
      const drop = document.createElement('div');
      drop.className = 'rain-particle';
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
      drop.style.animationDelay = `${Math.random() * 2}s`;
      container.appendChild(drop);
    }
  } else if (themeClass === 'weather-stormy') {
    // Tormenta con destellos y lluvia
    const flash = document.createElement('div');
    flash.className = 'lightning-flash';
    container.appendChild(flash);
    for (let i = 0; i < 40; i++) {
      const drop = document.createElement('div');
      drop.className = 'rain-particle';
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDuration = `${0.4 + Math.random() * 0.4}s`;
      drop.style.animationDelay = `${Math.random() * 2}s`;
      container.appendChild(drop);
    }
  } else if (themeClass === 'weather-cloudy') {
    // Nubes flotando
    for (let i = 0; i < 4; i++) {
      const cloud = document.createElement('div');
      cloud.className = 'cloud-particle';
      cloud.style.top = `${20 + i * 15}%`;
      cloud.style.width = `${180 + Math.random() * 150}px`;
      cloud.style.height = `${60 + Math.random() * 40}px`;
      cloud.style.animationDuration = `${25 + Math.random() * 20}s`;
      cloud.style.animationDelay = `${i * -6}s`;
      container.appendChild(cloud);
    }
  } else if (themeClass === 'weather-snowy') {
    // Nieve
    for (let i = 0; i < 30; i++) {
      const flake = document.createElement('div');
      flake.className = 'snow-particle';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDuration = `${3 + Math.random() * 4}s`;
      flake.style.animationDelay = `${Math.random() * 3}s`;
      container.appendChild(flake);
    }
  }
}


/**
 * Actualiza el estado visual del selector de unidad °C / °F
 */
export function updateUnitToggleUI(unit) {
  if (unit === 'F') {
    elements.unitCBtn.classList.remove('active');
    elements.unitFBtn.classList.add('active');
  } else {
    elements.unitCBtn.classList.add('active');
    elements.unitFBtn.classList.remove('active');
  }
  if (elements.activeUnitLabel) {
    elements.activeUnitLabel.textContent = `°${unit}`;
  }
}

/**
 * Actualiza la interfaz del Dashboard con todos los datos y gráficos
 */
export function updateWeatherDashboard(city, weather, isFromCache = false) {
  toggleLoader(false);
  elements.dashboard.classList.remove('hidden');
  elements.emptyState.classList.add('hidden');
  
  const unit = getTemperatureUnit();
  updateUnitToggleUI(unit);
  
  const current = weather.current_weather;
  const daily = weather.daily;
  const weatherInfo = getWeatherDescription(current.weathercode);
  
  // Fondo y partículas animadas
  elements.body.className = '';
  elements.body.classList.add(weatherInfo.themeClass);
  renderWeatherParticles(weatherInfo.themeClass);
  
  // Héroe
  elements.cityName.textContent = city.name;
  elements.cityCountry.textContent = city.country + (city.admin1 ? `, ${city.admin1}` : '');
  elements.currentTemp.textContent = formatTemp(current.temperature, unit);
  elements.weatherDesc.textContent = weatherInfo.text;
  elements.weatherIconContainer.innerHTML = weatherInfo.iconSvg;
  
  // Recomendación inteligente
  const tip = getSmartWeatherTip(
    current.temperature, 
    daily.precipitation_sum[0], 
    current.windspeed, 
    current.weathercode
  );
  elements.smartTipText.textContent = tip;
  
  // Detalles Extendidos
  const apparentT = weather.current?.apparent_temperature !== undefined ? formatTemp(weather.current.apparent_temperature, unit) : formatTemp(current.temperature, unit);
  const humidity = weather.current?.relative_humidity_2m !== undefined ? `${weather.current.relative_humidity_2m}%` : '--%';
  const pressure = weather.current?.surface_pressure !== undefined ? `${Math.round(weather.current.surface_pressure)} hPa` : '-- hPa';
  const precipProb = daily.precipitation_probability_max?.[0] !== undefined ? `${daily.precipitation_probability_max[0]}%` : '--%';
  
  // Nivel de Riesgo UV
  const uvVal = daily.uv_index_max?.[0];
  let uvText = '--';
  if (uvVal !== undefined) {
    if (uvVal <= 2) uvText = `${uvVal} (Bajo)`;
    else if (uvVal <= 5) uvText = `${uvVal} (Moderado)`;
    else if (uvVal <= 7) uvText = `${uvVal} (Alto)`;
    else if (uvVal <= 10) uvText = `${uvVal} (Muy Alto)`;
    else uvText = `${uvVal} (Extremo)`;
  }
  
  // Formateo de Hora Sol
  const formatTime = (timeStr) => timeStr ? timeStr.split('T')[1] : '--:--';
  const sunrise = formatTime(daily.sunrise?.[0]);
  const sunset = formatTime(daily.sunset?.[0]);

  if (elements.detailFeelsLike) elements.detailFeelsLike.textContent = `${apparentT}°${unit}`;
  if (elements.detailHumidity) elements.detailHumidity.textContent = humidity;
  if (elements.detailUv) elements.detailUv.textContent = uvText;
  if (elements.detailPrecipProb) elements.detailPrecipProb.textContent = precipProb;
  if (elements.detailWind) elements.detailWind.textContent = `${current.windspeed} km/h`;
  if (elements.detailPressure) elements.detailPressure.textContent = pressure;
  if (elements.detailSunrise) elements.detailSunrise.textContent = sunrise;
  if (elements.detailSunset) elements.detailSunset.textContent = sunset;

  
  // Indicador de Caché
  if (isFromCache) {
    elements.cacheIndicator.classList.remove('hidden');
    elements.cacheIndicatorText.textContent = 'Clima obtenido de la caché local (Actualizado hace menos de 10 min)';
  } else {
    elements.cacheIndicator.classList.add('hidden');
  }


  // Favorito toggle
  if (isFavorite(city.id)) {
    elements.favoriteToggle.classList.add('active');
  } else {
    elements.favoriteToggle.classList.remove('active');
  }
  
  // Generar etiquetas de días
  const dayLabels = [];
  elements.forecastGrid.innerHTML = '';
  
  for (let i = 0; i < 7; i++) {
    const date = daily.time[i];
    const wCode = daily.weathercode[i];
    const maxT = formatTemp(daily.temperature_2m_max[i], unit);
    const minT = formatTemp(daily.temperature_2m_min[i], unit);
    const precip = daily.precipitation_sum[i];
    
    const dayInfo = getWeatherDescription(wCode);
    const dayName = getDayName(date, i === 0);
    dayLabels.push(dayName);
    
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <span class="forecast-day">${dayName}</span>
      <div class="forecast-icon" title="${dayInfo.text}">
        ${dayInfo.iconSvg}
      </div>
      <div class="forecast-temps">
        <span class="forecast-temp-max">${maxT}°</span>
        <span class="forecast-temp-min">${minT}°</span>
      </div>
      ${precip > 0 ? `
        <div class="forecast-precip" title="Lluvia acumulada">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          <span>${precip}mm</span>
        </div>
      ` : ''}
    `;
    elements.forecastGrid.appendChild(card);
  }
  
  // Renderizar Gráfico SVG de tendencia de temperatura
  renderTemperatureChart(daily.temperature_2m_max, daily.temperature_2m_min, dayLabels, unit);
}
