import { describe, it, expect } from 'vitest';
import { getWeatherDescription } from '../js/api.js';

describe('Pruebas del servicio de Clima (API Mapping)', () => {
  
  it('Debería retornar descripción correcta para código de clima despejado (0)', () => {
    const result = getWeatherDescription(0);
    
    expect(result).toBeDefined();
    expect(result.text).toBe('despejado');
    expect(result.themeClass).toBe('weather-sunny');
    expect(result.iconSvg).toContain('svg');
    expect(result.iconSvg).toContain('circle'); // El sol tiene un elemento circle
  });

  it('Debería retornar descripción correcta para código de clima tormentoso (95)', () => {
    const result = getWeatherDescription(95);
    
    expect(result.text).toBe('tormenta');
    expect(result.themeClass).toBe('weather-stormy');
    expect(result.iconSvg).toContain('stroke="#f59e0b"'); // Icono de rayo naranja
  });

  it('Debería manejar códigos desconocidos de forma segura con un fallback', () => {
    const unknownCode = 999;
    const result = getWeatherDescription(unknownCode);
    
    expect(result.text).toBe('desconocido');
    expect(result.themeClass).toBe('theme-default');
    expect(result.iconSvg).toBeDefined();
  });
  
});
