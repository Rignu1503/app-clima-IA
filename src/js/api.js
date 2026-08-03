/**
 * Servicios de llamada a las APIs de Open-Meteo
 */

/**
 * Traduce un código de clima de la WMO a una descripción en español,
 * una clase de tema CSS y un icono SVG representativo.
 * @param {number} code - Código de clima WMO
 * @returns {Object} Descripción, clase de tema y código SVG
 */
export function getWeatherDescription(code) {
  const codeMap = {
    0: { text: 'despejado', theme: 'weather-sunny', icon: 'sunny' },
    1: { text: 'principalmente despejado', theme: 'weather-sunny', icon: 'sunny' },
    2: { text: 'parcialmente nublado', theme: 'weather-cloudy', icon: 'cloudy' },
    3: { text: 'nublado', theme: 'weather-cloudy', icon: 'cloudy' },
    45: { text: 'niebla', theme: 'weather-cloudy', icon: 'cloudy' },
    48: { text: 'niebla con escarcha', theme: 'weather-cloudy', icon: 'cloudy' },
    51: { text: 'llovizna ligera', theme: 'weather-rainy', icon: 'rainy' },
    53: { text: 'llovizna moderada', theme: 'weather-rainy', icon: 'rainy' },
    55: { text: 'llovizna densa', theme: 'weather-rainy', icon: 'rainy' },
    56: { text: 'llovizna helada ligera', theme: 'weather-snowy', icon: 'snowy' },
    57: { text: 'llovizna helada densa', theme: 'weather-snowy', icon: 'snowy' },
    61: { text: 'lluvia ligera', theme: 'weather-rainy', icon: 'rainy' },
    63: { text: 'lluvia moderada', theme: 'weather-rainy', icon: 'rainy' },
    65: { text: 'lluvia fuerte', theme: 'weather-rainy', icon: 'rainy' },
    66: { text: 'lluvia helada ligera', theme: 'weather-snowy', icon: 'snowy' },
    67: { text: 'lluvia helada fuerte', theme: 'weather-snowy', icon: 'snowy' },
    71: { text: 'nevada ligera', theme: 'weather-snowy', icon: 'snowy' },
    73: { text: 'nevada moderada', theme: 'weather-snowy', icon: 'snowy' },
    75: { text: 'nevada fuerte', theme: 'weather-snowy', icon: 'snowy' },
    77: { text: 'granizo', theme: 'weather-snowy', icon: 'snowy' },
    80: { text: 'lluvias ligeras', theme: 'weather-rainy', icon: 'rainy' },
    81: { text: 'lluvias moderadas', theme: 'weather-rainy', icon: 'rainy' },
    82: { text: 'lluvias violentas', theme: 'weather-rainy', icon: 'rainy' },
    85: { text: 'chubascos de nieve ligeros', theme: 'weather-snowy', icon: 'snowy' },
    86: { text: 'chubascos de nieve fuertes', theme: 'weather-snowy', icon: 'snowy' },
    95: { text: 'tormenta', theme: 'weather-stormy', icon: 'stormy' },
    96: { text: 'tormenta con granizo ligero', theme: 'weather-stormy', icon: 'stormy' },
    99: { text: 'tormenta con granizo fuerte', theme: 'weather-stormy', icon: 'stormy' }
  };

  const defaultWeather = { text: 'desconocido', theme: 'theme-default', icon: 'cloudy' };
  const weather = codeMap[code] || defaultWeather;
  
  return {
    text: weather.text,
    themeClass: weather.theme,
    iconSvg: getIconSvg(weather.icon)
  };
}

/**
 * Devuelve el SVG correspondiente al tipo de icono
 * @param {string} type - Tipo de icono ('sunny', 'cloudy', 'rainy', 'snowy', 'stormy')
 * @returns {string} Código SVG
 */
function getIconSvg(type) {
  const icons = {
    sunny: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="5" fill="#f59e0b" stroke="#d97706" stroke-width="1.5"/>
        <path d="M12 2V4M12 20V22M4 12H2M22 12H20M19.07 4.93L17.66 6.34M6.34 17.66L4.93 19.07M19.07 19.07L17.66 17.66M6.34 6.34L4.93 4.93" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    cloudy: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18.4 13C20.4 13 22 14.6 22 16.6C22 18.6 20.4 20.2 18.4 20.2H6.5C4 20.2 2 18.2 2 15.7C2 13.5 3.6 11.7 5.7 11.3C6.5 7.8 9.6 5.2 13.4 5.2C17.2 5.2 20.3 7.8 21.1 11.3" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round" fill="rgba(148, 163, 184, 0.2)"/>
        <path d="M10 6C10.5 4.5 11.8 3.5 13.5 3.5C15.8 3.5 17.7 5.4 17.7 7.7" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    `,
    rainy: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 12C20 9.8 18.2 8 16 8C15.6 8 15.2 8.1 14.9 8.2C13.9 5.7 11.4 4 8.5 4C4.9 4 2 6.9 2 10.5C2 10.9 2.1 11.4 2.2 11.8M20 12C20.6 12.4 21 13.1 21 14C21 15.7 19.7 17 18 17H6C4.3 17 3 15.7 3 14C3 12.9 3.6 12 4.5 11.5" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M8 19L7 21M12 19L11 22M16 19L15 21" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    snowy: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 12C20 9.8 18.2 8 16 8C15.6 8 15.2 8.1 14.9 8.2C13.9 5.7 11.4 4 8.5 4C4.9 4 2 6.9 2 10.5C2 10.9 2.1 11.4 2.2 11.8M20 12C20.6 12.4 21 13.1 21 14C21 15.7 19.7 17 18 17H6C4.3 17 3 15.7 3 14C3 12.9 3.6 12 4.5 11.5" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M8 20H8.01M12 20H12.01M16 20H16.01M10 22H10.01M14 22H14.01" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `,
    stormy: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 12C20 9.8 18.2 8 16 8C15.6 8 15.2 8.1 14.9 8.2C13.9 5.7 11.4 4 8.5 4C4.9 4 2 6.9 2 10.5C2 10.9 2.1 11.4 2.2 11.8M20 12C20.6 12.4 21 13.1 21 14C21 15.7 19.7 17 18 17H6C4.3 17 3 15.7 3 14C3 12.9 3.6 12 4.5 11.5" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M13 18L10 21H13L12 24" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `
  };
  return icons[type] || icons.cloudy;
}

/**
 * Busca las coordenadas geográficas de una ciudad por su nombre.
 * @param {string} cityName - Nombre de la ciudad a buscar
 * @returns {Promise<Object|null>} Objeto de la ciudad o null si no se encuentra
 */
export async function searchCity(cityName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=es`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error en el servidor de geolocalización (${response.status})`);
    }
    
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      return null; // Ciudad no encontrada
    }
    
    return data.results[0]; // Retorna la primera coincidencia
  } catch (error) {
    console.error('Error al buscar ciudad:', error);
    throw error;
  }
}

/**
 * Obtiene los datos del clima de unas coordenadas dadas para los siguientes 7 días,
 * incluyendo parámetros meteorológicos extendidos (sensación térmica, humedad, UV, presión, amanecer/atardecer).
 * @param {number} latitude - Latitud de la ubicación
 * @param {number} longitude - Longitud de la ubicación
 * @returns {Promise<Object>} Datos meteorológicos procesados
 */
export async function getWeatherData(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,windspeed_10m_max,uv_index_max,sunrise,sunset&timezone=auto`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error al consultar el clima (${response.status})`);
    }
    
    const data = await response.json();
    if (!data || (!data.current_weather && !data.current) || !data.daily) {
      throw new Error('Formato de datos del clima incorrecto');
    }
    
    // Normalizar current_weather para mantener retrocompatibilidad
    if (!data.current_weather && data.current) {
      data.current_weather = {
        temperature: data.current.temperature_2m,
        weathercode: data.current.weather_code,
        windspeed: data.current.wind_speed_10m
      };
    }
    
    return data;
  } catch (error) {
    console.error('Error al obtener datos del clima:', error);
    throw error;
  }
}


/**
 * Obtiene la ubicación/ciudad actual del usuario usando HTML5 Geolocation o IP
 * @returns {Promise<Object|null>} Objeto de ciudad con nombre y coordenadas
 */
export async function getCurrentUserLocation() {
  return new Promise((resolve) => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Geocodificación inversa con BigDataCloud
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=es`);
            if (res.ok) {
              const data = await res.json();
              const cityName = data.city || data.locality || data.principalSubdivision || 'Mi Ubicación';
              const country = data.countryName || '';
              resolve({
                id: `geo_${latitude.toFixed(2)}_${longitude.toFixed(2)}`,
                name: cityName,
                country: country ? `${country} (Ubicación Actual)` : 'Ubicación Actual',
                latitude: latitude,
                longitude: longitude,
                isCurrentLocation: true
              });
              return;
            }
          } catch (e) {
            console.warn('Reverse geocoding falló, usando IP...', e);
          }
          resolve(await getLocationByIP());
        },
        async (error) => {
          console.warn('Geolocalización del navegador denegada o no disponible:', error.message);
          resolve(await getLocationByIP());
        },
        { timeout: 4000 }
      );
    } else {
      getLocationByIP().then(resolve);
    }
  });
}

/**
 * Obtiene ubicación aproximada mediante servicio de IP libre
 */
async function getLocationByIP() {
  try {
    const res = await fetch('https://ipapi.co/json/');
    if (res.ok) {
      const data = await res.json();
      if (data.city && data.latitude && data.longitude) {
        return {
          id: `ip_${data.city}`,
          name: data.city,
          country: data.country_name ? `${data.country_name} (Ubicación Aprox.)` : 'Ubicación Actual',
          latitude: data.latitude,
          longitude: data.longitude,
          isCurrentLocation: true
        };
      }
    }
  } catch (e) {
    console.warn('Geolocalización por IP falló:', e);
  }
  return null;
}

/**
 * Obtiene hasta 5 sugerencias de ciudades para el autocompletado en tiempo real
 * @param {string} query - Término parcial ingresado por el usuario
 * @returns {Promise<Array<Object>>} Lista de coincidencias
 */
export async function searchCitySuggestions(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=es`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.warn('Error al buscar sugerencias:', error);
    return [];
  }
}



