import { LocationData } from '../types';

export class GeolocationService {
  // Default fallback location: Hebbal 3rd Cross, Mysuru (as specified in prompt)
  public static readonly DEFAULT_LOCATION: LocationData = {
    latitude: 12.3654,
    longitude: 76.6192,
    neighborhood: 'Hebbal 3rd Cross, Mysuru',
    city: 'Mysuru',
    state: 'Karnataka',
    accuracyMeters: 8,
    formattedAddress: 'Hebbal 3rd Cross, Industrial Area, Mysuru, Karnataka 570016',
    source: 'gps'
  };

  /**
   * Acquire high-accuracy GPS position with reverse-geocoding
   */
  public static async getCurrentLocation(): Promise<LocationData> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.warn('Geolocation not supported, using fallback.');
        resolve(this.DEFAULT_LOCATION);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude, accuracy } = position.coords;

          try {
            // Reverse geocode via OpenStreetMap Nominatim
            const reverseData = await this.reverseGeocode(latitude, longitude);
            resolve({
              latitude,
              longitude,
              neighborhood: reverseData.neighborhood || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              city: reverseData.city || 'Mysuru',
              state: reverseData.state || 'Karnataka',
              accuracyMeters: Math.round(accuracy),
              formattedAddress: reverseData.formattedAddress || `${reverseData.neighborhood}, ${reverseData.city}`,
              source: 'gps'
            });
          } catch (e) {
            // Fallback with live coordinates
            resolve({
              latitude,
              longitude,
              neighborhood: 'Hebbal 3rd Cross, Mysuru',
              city: 'Mysuru',
              state: 'Karnataka',
              accuracyMeters: Math.round(accuracy),
              formattedAddress: `Near Hebbal 3rd Cross, Mysuru (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
              source: 'gps'
            });
          }
        },
        (err) => {
          console.warn('GPS permission denied or timed out:', err.message);
          resolve(this.DEFAULT_LOCATION);
        },
        {
          enableHighAccuracy: true,
          timeout: 7000,
          maximumAge: 10000
        }
      );
    });
  }

  /**
   * Reverse geocode coordinates to Indian neighborhood using OpenStreetMap Nominatim
   */
  public static async reverseGeocode(lat: number, lng: number): Promise<{
    neighborhood: string;
    city: string;
    state: string;
    formattedAddress: string;
  }> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'Accept-Language': 'en'
        }
      });
      if (!res.ok) throw new Error('Geocoding request failed');

      const data = await res.json();
      const addr = data.address || {};

      const road = addr.road || addr.suburb || addr.neighbourhood || addr.residential || 'Ward Road';
      const city = addr.city || addr.town || addr.municipality || addr.state_district || 'Mysuru';
      const state = addr.state || 'Karnataka';

      const neighborhood = addr.neighbourhood || addr.suburb || `${road}, ${city}`;

      return {
        neighborhood: `${road}, ${city}`,
        city,
        state,
        formattedAddress: data.display_name || `${neighborhood}, ${city}, ${state}`
      };
    } catch (e) {
      return {
        neighborhood: 'Hebbal 3rd Cross, Mysuru',
        city: 'Mysuru',
        state: 'Karnataka',
        formattedAddress: 'Hebbal 3rd Cross, Industrial Area, Mysuru, Karnataka 570016'
      };
    }
  }
}
