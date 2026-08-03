// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { 
  getCachedWeather, 
  setCachedWeather, 
  getFavorites, 
  addFavorite, 
  removeFavorite,
  saveLastSuccessfulSearch,
  getLastSuccessfulSearch 
} from '../js/storage.js';


describe('Pruebas de Persistencia Local (Caché y Favoritos)', () => {
  
  beforeEach(() => {
    // Limpiar localStorage antes de cada prueba
    localStorage.clear();
  });

  it('Debería guardar y recuperar datos del clima en la caché', () => {
    const lat = 40.4168;
    const lon = -3.7038;
    const mockWeather = { temp: 25, unit: 'C', summary: 'Soleado' };
    
    // Guardar en la caché
    setCachedWeather(lat, lon, mockWeather);
    
    // Recuperar
    const cached = getCachedWeather(lat, lon);
    expect(cached).toEqual(mockWeather);
  });

  it('Debería invalidar/expirar la caché si supera el tiempo de vida (TTL)', () => {
    const lat = 4.7110;
    const lon = -74.0721;
    const mockWeather = { temp: 18, unit: 'C' };
    
    // Guardar en la caché
    setCachedWeather(lat, lon, mockWeather);
    
    // Simular expiración manipulando manualmente el timestamp en localStorage
    const key = `skypulse_cache_${Number(lat).toFixed(4)}_${Number(lon).toFixed(4)}`;
    const cacheObj = JSON.parse(localStorage.getItem(key));
    
    // Establecer la fecha de guardado a 15 minutos en el pasado (superando los 10 min de TTL)
    cacheObj.timestamp = Date.now() - (15 * 60 * 1000);
    localStorage.setItem(key, JSON.stringify(cacheObj));
    
    // Intentar recuperar: debería retornar null y remover de localStorage
    const cached = getCachedWeather(lat, lon);
    expect(cached).toBeNull();
    expect(localStorage.getItem(key)).toBeNull(); // Se debió autolimpiar
  });

  it('Debería agregar y quitar ciudades de la lista de favoritos', () => {
    const city = { id: 12345, name: 'Madrid', country: 'España', latitude: 40.4, longitude: -3.7 };
    
    // Lista inicial vacía
    expect(getFavorites()).toEqual([]);
    
    // Añadir
    addFavorite(city);
    let favs = getFavorites();
    expect(favs.length).toBe(1);
    expect(favs[0].name).toBe('Madrid');
    
    // Evitar duplicados
    addFavorite(city);
    expect(getFavorites().length).toBe(1);
    
    // Eliminar
    removeFavorite(city.id);
    expect(getFavorites()).toEqual([]);
  });

  it('Debería guardar y recuperar la última búsqueda exitosa como respaldo', () => {
    const city = { id: 99, name: 'Bogotá', country: 'Colombia' };
    const weather = { temp: 19 };
    
    expect(getLastSuccessfulSearch()).toBeNull();
    
    saveLastSuccessfulSearch(city, weather);
    
    const last = getLastSuccessfulSearch();
    expect(last).not.toBeNull();
    expect(last.city.name).toBe('Bogotá');
    expect(last.weather.temp).toBe(19);
  });

});

