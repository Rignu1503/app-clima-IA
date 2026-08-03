import { 
  searchCity, 
  getWeatherData, 
  getCurrentUserLocation, 
  searchCitySuggestions 
} from './api.js';
import { 
  addFavorite, 
  removeFavorite, 
  isFavorite, 
  addHistory, 
  getCachedWeather, 
  setCachedWeather,
  saveLastSuccessfulSearch,
  getLastSuccessfulSearch,
  getTemperatureUnit,
  setTemperatureUnit 
} from './storage.js';
import { 
  updateWeatherDashboard, 
  toggleLoader, 
  showToast, 
  renderFavorites, 
  renderHistory,
  renderSuggestions,
  hideSuggestions
} from './ui.js';

// --- ESTADO DE LA APLICACIÓN ---
let activeCity = null;
let activeWeather = null;
let debounceTimer = null;

/**
 * Maneja el fallo de la API o red mostrando la última búsqueda exitosa registrada
 */
function handleApiFailure(customErrorMessage) {
  toggleLoader(false);
  const lastSearch = getLastSuccessfulSearch();
  
  if (lastSearch && lastSearch.city && lastSearch.weather) {
    activeCity = lastSearch.city;
    activeWeather = lastSearch.weather;
    updateWeatherDashboard(lastSearch.city, lastSearch.weather, true);
    showToast(`${customErrorMessage} Mostrando datos de tu última búsqueda realizada (${lastSearch.city.name}).`, 'warning');
  } else {
    showToast(`${customErrorMessage} No hay búsquedas anteriores almacenadas.`, 'error');
  }
}

/**
 * Busca e inicia la visualización del clima para una ciudad por nombre
 */
async function performSearch(cityName) {
  if (!cityName || cityName.trim() === '') return;
  
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = cityName;
  hideSuggestions();
  
  toggleLoader(true);
  
  try {
    const city = await searchCity(cityName);
    if (!city) {
      toggleLoader(false);
      showToast(`No se encontró la ciudad "${cityName}". Revisa la ortografía e intenta de nuevo.`, 'warning');
      return;
    }
    await loadAndDisplayWeather(city);
  } catch (error) {
    console.error('Error al realizar la búsqueda:', error);
    handleApiFailure(`No se pudo consultar el clima para "${cityName}".`);
  }
}

/**
 * Carga el clima de un objeto de ciudad específico
 */
async function loadAndDisplayWeather(city) {
  activeCity = city;
  
  let weather = getCachedWeather(city.latitude, city.longitude);
  let fromCache = true;
  
  if (!weather) {
    fromCache = false;
    weather = await getWeatherData(city.latitude, city.longitude);
    setCachedWeather(city.latitude, city.longitude, weather);
  }
  
  activeWeather = weather;
  saveLastSuccessfulSearch(city, weather);
  updateWeatherDashboard(city, weather, fromCache);
  
  if (city.name) {
    addHistory(city.name);
    renderHistory(performSearch);
  }
}

/**
 * Selecciona una ciudad directamente por su objeto (ej: desde favoritos o sugerencias)
 */
async function selectCityDirectly(city) {
  if (!city) return;
  
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = city.name;
  hideSuggestions();
  
  toggleLoader(true);
  
  try {
    await loadAndDisplayWeather(city);
  } catch (error) {
    console.error('Error al cargar la ciudad:', error);
    handleApiFailure(`Error de red al consultar "${city.name}".`);
  }
}

/**
 * Alterna entre °C y °F
 */
function handleUnitChange(newUnit) {
  setTemperatureUnit(newUnit);
  if (activeCity && activeWeather) {
    updateWeatherDashboard(activeCity, activeWeather, false);
    showToast(`Unidad cambiada a °${newUnit}`, 'info');
  }
}

/**
 * Maneja el autocompletado en tiempo real con debounce
 */
function handleInputAutocomplete(query) {
  clearTimeout(debounceTimer);
  if (!query || query.trim().length < 2) {
    hideSuggestions();
    return;
  }
  
  debounceTimer = setTimeout(async () => {
    const suggestions = await searchCitySuggestions(query);
    renderSuggestions(suggestions, selectCityDirectly);
  }, 300);
}

/**
 * Alterna el estado de favoritos de la ciudad activa
 */
function handleFavoriteToggle() {
  if (!activeCity) return;
  
  const button = document.getElementById('favorite-toggle');
  
  if (isFavorite(activeCity.id)) {
    removeFavorite(activeCity.id);
    button.classList.remove('active');
    showToast(`Removiste "${activeCity.name}" de tus favoritos.`, 'info');
  } else {
    addFavorite(activeCity);
    button.classList.add('active');
    showToast(`¡Añadiste "${activeCity.name}" a favoritos!`, 'success');
  }
  
  renderFavorites(selectCityDirectly, handleRemoveFavoriteFromBar);
}

/**
 * Elimina favoritos desde la barra rápida del header
 */
function handleRemoveFavoriteFromBar(cityId) {
  removeFavorite(cityId);
  showToast('Ciudad eliminada de favoritos.', 'info');
  
  if (activeCity && activeCity.id === cityId) {
    const button = document.getElementById('favorite-toggle');
    if (button) button.classList.remove('active');
  }
  
  renderFavorites(selectCityDirectly, handleRemoveFavoriteFromBar);
}

// --- INICIALIZACIÓN DE LA APLICACIÓN ---
document.addEventListener('DOMContentLoaded', async () => {
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const favoriteToggle = document.getElementById('favorite-toggle');
  const unitCBtn = document.getElementById('unit-c');
  const unitFBtn = document.getElementById('unit-f');
  
  // Eventos de Formulario y Autocompletado
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      performSearch(query);
    });
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      handleInputAutocomplete(e.target.value);
    });
  }
  
  // Ocultar sugerencias al hacer click fuera
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
      hideSuggestions();
    }
  });
  
  // Controles de unidad °C / °F
  if (unitCBtn) unitCBtn.addEventListener('click', () => handleUnitChange('C'));
  if (unitFBtn) unitFBtn.addEventListener('click', () => handleUnitChange('F'));
  
  if (favoriteToggle) {
    favoriteToggle.addEventListener('click', handleFavoriteToggle);
  }
  
  // Renderizar favoritos e historial
  renderFavorites(selectCityDirectly, handleRemoveFavoriteFromBar);
  renderHistory(performSearch);
  
  // Carga inicial (Ubicación real -> Última búsqueda -> Favorito)
  toggleLoader(true);
  
  try {
    const userLocation = await getCurrentUserLocation();
    if (userLocation) {
      showToast(`Ubicación detectada: ${userLocation.name}`, 'info');
      await selectCityDirectly(userLocation);
      return;
    }
  } catch (geoErr) {
    console.warn('No se pudo obtener la geolocalización:', geoErr);
  }
  
  const lastSearch = getLastSuccessfulSearch();
  if (lastSearch && lastSearch.city && lastSearch.weather) {
    selectCityDirectly(lastSearch.city);
  } else {
    const recentFavorites = localStorage.getItem('skypulse_favorites');
    const parsedFavs = recentFavorites ? JSON.parse(recentFavorites) : [];
    if (parsedFavs.length > 0) {
      selectCityDirectly(parsedFavs[0]);
    } else {
      toggleLoader(false);
    }
  }
});
