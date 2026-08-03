/**
 * Manejo de localStorage (Favoritos, Historial y Caché de Clima con TTL)
 */

const KEYS = {
  FAVORITES: 'skypulse_favorites',
  HISTORY: 'skypulse_history',
  CACHE_PREFIX: 'skypulse_cache_',
  LAST_SUCCESSFUL: 'skypulse_last_successful',
  UNIT_PREF: 'skypulse_temp_unit'
};

const CACHE_TTL = 10 * 60 * 1000; // 10 minutos en milisegundos

// --- GESTIÓN DE UNIDADES DE TEMPERATURA ---

/**
 * Obtiene la preferencia de unidad de temperatura ('C' o 'F')
 * @returns {string} 'C' o 'F'
 */
export function getTemperatureUnit() {
  return localStorage.getItem(KEYS.UNIT_PREF) || 'C';
}

/**
 * Guarda la preferencia de unidad de temperatura
 * @param {string} unit - 'C' o 'F'
 */
export function setTemperatureUnit(unit) {
  if (unit === 'C' || unit === 'F') {
    localStorage.setItem(KEYS.UNIT_PREF, unit);
  }
}

// --- GESTIÓN DE FAVORITOS ---

/**
 * Obtiene la lista de favoritos de localStorage
 * @returns {Array<Object>} Lista de ciudades favoritas
 */
export function getFavorites() {
  try {
    const data = localStorage.getItem(KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al leer favoritos:', error);
    return [];
  }
}

/**
 * Agrega una ciudad a favoritos
 * @param {Object} city - Objeto de ciudad (id, name, country, latitude, longitude)
 */
export function addFavorite(city) {
  const favorites = getFavorites();
  // Evitar duplicados
  if (!favorites.some(fav => fav.id === city.id)) {
    favorites.push({
      id: city.id,
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude
    });
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
  }
}

/**
 * Elimina una ciudad de favoritos
 * @param {number|string} cityId - ID de la ciudad
 */
export function removeFavorite(cityId) {
  let favorites = getFavorites();
  favorites = favorites.filter(fav => fav.id !== cityId);
  localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
}

/**
 * Verifica si una ciudad ya está en favoritos
 * @param {number|string} cityId - ID de la ciudad
 * @returns {boolean} True si es favorito
 */
export function isFavorite(cityId) {
  const favorites = getFavorites();
  return favorites.some(fav => fav.id === cityId);
}

// --- GESTIÓN DE HISTORIAL ---

/**
 * Obtiene el historial de búsquedas recientes
 * @returns {Array<string>} Historial de nombres de ciudades
 */
export function getHistory() {
  try {
    const data = localStorage.getItem(KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al leer historial:', error);
    return [];
  }
}

/**
 * Agrega una búsqueda al historial (máximo 5 elementos)
 * @param {string} cityName - Nombre de la ciudad buscada
 */
export function addHistory(cityName) {
  if (!cityName || typeof cityName !== 'string') return;
  
  const cleanName = cityName.trim();
  if (cleanName === '') return;

  let history = getHistory();
  // Remover si ya existe para reordenarlo al principio
  history = history.filter(name => name.toLowerCase() !== cleanName.toLowerCase());
  history.unshift(cleanName);
  
  // Limitar a los 5 más recientes
  if (history.length > 5) {
    history = history.slice(0, 5);
  }
  
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
}

// --- CACHÉ DE CLIMA CON TTL ---

/**
 * Genera la clave única para la caché del clima basada en coordenadas
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud
 * @returns {string} Clave única
 */
function getCacheKey(lat, lon) {
  // Redondeamos a 4 decimales para mayor consistencia
  return `${KEYS.CACHE_PREFIX}${Number(lat).toFixed(4)}_${Number(lon).toFixed(4)}`;
}

/**
 * Obtiene los datos del clima guardados en caché si no han expirado
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud
 * @returns {Object|null} Datos del clima o null si expiró/no existe
 */
export function getCachedWeather(lat, lon) {
  const key = getCacheKey(lat, lon);
  try {
    const cachedData = localStorage.getItem(key);
    if (!cachedData) return null;
    
    const { timestamp, data } = JSON.parse(cachedData);
    const now = Date.now();
    
    // Si ha pasado más tiempo que el TTL, borrar caché y retornar null
    if (now - timestamp > CACHE_TTL) {
      localStorage.removeItem(key);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error al leer caché del clima:', error);
    return null;
  }
}

/**
 * Guarda los datos de clima en la caché con la marca de tiempo actual
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud
 * @param {Object} data - Objeto de datos del clima
 */
export function setCachedWeather(lat, lon, data) {
  const key = getCacheKey(lat, lon);
  try {
    const cacheObject = {
      timestamp: Date.now(),
      data: data
    };
    localStorage.setItem(key, JSON.stringify(cacheObject));
  } catch (error) {
    console.error('Error al escribir en la caché del clima:', error);
  }
}

// --- ÚLTIMA BÚSQUEDA EXITOSA (FALLBACK) ---

/**
 * Guarda la información completa de la última búsqueda exitosa
 * @param {Object} city - Datos de la ciudad
 * @param {Object} weather - Datos del clima
 */
export function saveLastSuccessfulSearch(city, weather) {
  try {
    const payload = {
      city,
      weather,
      timestamp: Date.now()
    };
    localStorage.setItem(KEYS.LAST_SUCCESSFUL, JSON.stringify(payload));
  } catch (error) {
    console.error('Error al guardar la última búsqueda exitosa:', error);
  }
}

/**
 * Obtiene la última búsqueda exitosa guardada
 * @returns {Object|null} Objeto { city, weather, timestamp } o null
 */
export function getLastSuccessfulSearch() {
  try {
    const data = localStorage.getItem(KEYS.LAST_SUCCESSFUL);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error al recuperar la última búsqueda exitosa:', error);
    return null;
  }
}

