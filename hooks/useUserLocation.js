import { useCallback, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { isValidIndianPincode, reverseGeocode } from '../services/geoService.js';
import {
  INDIAN_CITY_PRESETS,
  resolveCityByPincode,
} from '../utils/distance.js';

const GEOLOCATION_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

const EMPTY_LOCATION = {
  lat: null,
  lng: null,
  accuracy: null,
  timestamp: null,
  readingsCount: 0,
  timeSinceFirstMs: null,
  house_number: '',
  road: '',
  neighbourhood: '',
  locality: '',
  city: '',
  state: '',
  postcode: '',
  formattedAddress: '',
  source: null,
};

export const GEOLOCATION_ERROR_MESSAGES = {
  1: 'Location access is off. Allow location in your browser settings and tap Try again, or choose your area on the map.',
  2: 'We could not find your position. Try moving near a window, or choose your area on the map.',
  3: 'Location took too long. Tap Try again.',
  unavailable:
    'We could not find your position. Try moving near a window, or choose your area on the map.',
};

export function getAddressStatusLabel(location) {
  if (!location || location.lat === null || location.lng === null) {
    return null;
  }
  if (location.source === 'map') {
    return 'Exact spot pinned on map';
  }
  if (location.source === 'gps') {
    const acc =
      location.accuracy !== null && location.accuracy !== undefined
        ? location.accuracy
        : 0;
    return `Accurate to about ${acc} m.`;
  }
  if (location.source === 'manual') {
    return location.city ? `Approximate: ${location.city}` : 'Approximate';
  }
  return null;
}

/**
 * React hook managing real device location via navigator.geolocation.getCurrentPosition
 * with zero default city and zero hard-coded fallback coordinates.
 *
 * States: 'not_asked' | 'detecting' | 'granted' | 'denied' | 'unavailable' | 'timeout' | 'manual'
 * Sources: 'gps' | 'map' | 'manual' | null
 *
 * TEST CHECKLIST:
 * - Allow location on a phone: the detected street or area should be correct within about 50 m.
 * - Deny location: the message appears, and no city is set automatically.
 * - Choose a city manually: the label shows "Approximate."
 * - Map pin moved: the address updates.
 */
export function useUserLocation() {
  const { state, dispatch, showToast } = useAppContext();
  const lookupSeqRef = useRef(0);
  const addressDetailsRef = useRef(state.userAddressDetails);

  addressDetailsRef.current = state.userAddressDetails;

  const runReverseGeocode = useCallback(
    async ({ lat, lng, accuracy, timestamp, source }) => {
      const seq = ++lookupSeqRef.current;
      const resolvedTimestamp = timestamp ?? Date.now();
      const resolvedAccuracy =
        accuracy !== null && accuracy !== undefined && Number.isFinite(accuracy)
          ? Math.round(accuracy)
          : null;

      dispatch({
        type: 'SET_LOCATION_STATE',
        payload: {
          locationStatus: 'granted',
          locationError: null,
          locationDetecting: false,
          locationProgress: null,
          addressLoading: true,
          addressError: null,
          userLocation: {
            lat,
            lng,
            accuracy: resolvedAccuracy,
            timestamp: resolvedTimestamp,
            readingsCount: source === 'gps' ? 1 : 0,
            timeSinceFirstMs: source === 'gps' ? 0 : null,
            house_number: '',
            road: '',
            neighbourhood: '',
            locality: '',
            city: '',
            state: '',
            postcode: '',
            formattedAddress: '',
            source,
          },
        },
      });

      try {
        const addr = await reverseGeocode(lat, lng);
        if (seq !== lookupSeqRef.current) return addr;

        const currentDetails = addressDetailsRef.current;
        const areaText = addr.neighbourhood || addr.locality || '';

        dispatch({
          type: 'SET_LOCATION_STATE',
          payload: {
            addressLoading: false,
            addressError: null,
            userLocation: {
              lat,
              lng,
              accuracy: resolvedAccuracy,
              timestamp: resolvedTimestamp,
              readingsCount: source === 'gps' ? 1 : 0,
              timeSinceFirstMs: source === 'gps' ? 0 : null,
              house_number: addr.house_number || '',
              road: addr.road || '',
              neighbourhood: addr.neighbourhood || '',
              locality: addr.locality || '',
              city: addr.city || '',
              state: addr.state || '',
              postcode: addr.postcode || '',
              formattedAddress: addr.formatted || '',
              source,
            },
            userAddressDetails: {
              ...currentDetails,
              houseNumber: currentDetails.houseNumber || addr.house_number || '',
              road: addr.road || '',
              area: areaText || '',
              city: addr.city || '',
              state: addr.state || '',
              pincode: addr.postcode || '',
            },
          },
        });
        return addr;
      } catch {
        if (seq !== lookupSeqRef.current) return null;
        dispatch({
          type: 'SET_LOCATION_STATE',
          payload: {
            addressLoading: false,
            addressError: 'Address lookup is unavailable right now.',
          },
        });
        return null;
      }
    },
    [dispatch]
  );

  const cancelDetection = useCallback(() => {
    lookupSeqRef.current += 1;
    dispatch({
      type: 'SET_LOCATION_STATE',
      payload: {
        locationDetecting: false,
        locationProgress: null,
        locationStatus:
          state.userLocation.lat !== null && state.userLocation.lng !== null
            ? state.userLocation.source === 'manual'
              ? 'manual'
              : 'granted'
            : 'not_asked',
      },
    });
  }, [
    dispatch,
    state.userLocation.lat,
    state.userLocation.lng,
    state.userLocation.source,
  ]);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      dispatch({
        type: 'SET_LOCATION_STATE',
        payload: {
          locationStatus: 'unavailable',
          locationError: GEOLOCATION_ERROR_MESSAGES.unavailable,
          locationDetecting: false,
          locationProgress: null,
          addressLoading: false,
          userLocation: EMPTY_LOCATION,
        },
      });
      return;
    }

    dispatch({
      type: 'SET_LOCATION_STATE',
      payload: {
        locationStatus: 'detecting',
        locationDetecting: true,
        locationProgress: 'Detecting your current location…',
        locationError: null,
        addressError: null,
      },
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          dispatch({
            type: 'SET_LOCATION_STATE',
            payload: {
              locationStatus: 'unavailable',
              locationError: GEOLOCATION_ERROR_MESSAGES[2],
              locationDetecting: false,
              locationProgress: null,
              addressLoading: false,
              userLocation: EMPTY_LOCATION,
            },
          });
          return;
        }

        const measuredAccuracy = Number.isFinite(accuracy)
          ? Math.max(0, Math.round(accuracy))
          : 0;

        runReverseGeocode({
          lat: latitude,
          lng: longitude,
          accuracy: measuredAccuracy,
          timestamp: position.timestamp || Date.now(),
          source: 'gps',
        });
      },
      (err) => {
        const code = err?.code;
        let nextStatus = 'unavailable';
        let message = GEOLOCATION_ERROR_MESSAGES.unavailable;

        if (code === 1) {
          nextStatus = 'denied';
          message = GEOLOCATION_ERROR_MESSAGES[1];
        } else if (code === 2) {
          nextStatus = 'unavailable';
          message = GEOLOCATION_ERROR_MESSAGES[2];
        } else if (code === 3) {
          nextStatus = 'timeout';
          message = GEOLOCATION_ERROR_MESSAGES[3];
        }

        dispatch({
          type: 'SET_LOCATION_STATE',
          payload: {
            locationStatus: nextStatus,
            locationError: message,
            locationDetecting: false,
            locationProgress: null,
            addressLoading: false,
            userLocation: EMPTY_LOCATION,
          },
        });
      },
      GEOLOCATION_OPTIONS
    );
  }, [dispatch, runReverseGeocode]);

  const setLocationOnMap = useCallback(
    async (lat, lng) => {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

      const addr = await runReverseGeocode({
        lat,
        lng,
        accuracy: null,
        timestamp: Date.now(),
        source: 'map',
      });
      showToast({
        title: addr?.city
          ? `Pinned spot in ${addr.locality ? `${addr.locality}, ` : ''}${addr.city}`
          : 'Map pin updated',
        description: 'Shop distances and delivery address updated.',
        variant: 'success',
      });
      return addr;
    },
    [runReverseGeocode, showToast]
  );

  const setManualCity = useCallback(
    (cityInput, options = {}) => {
      const { silent = false } = options;

      const cleanName =
        typeof cityInput === 'string'
          ? cityInput.trim()
          : String(cityInput?.city || '').trim();

      if (!cleanName) {
        lookupSeqRef.current += 1;
        dispatch({
          type: 'SET_LOCATION_STATE',
          payload: {
            userLocation: EMPTY_LOCATION,
            locationStatus: 'not_asked',
            locationError: null,
            locationDetecting: false,
            locationProgress: null,
            addressLoading: false,
            addressError: null,
          },
        });
        return false;
      }

      const preset = INDIAN_CITY_PRESETS.find(
        (c) => c.city.toLowerCase() === cleanName.toLowerCase()
      );
      if (!preset) return false;

      lookupSeqRef.current += 1;
      const currentDetails = addressDetailsRef.current;
      dispatch({
        type: 'SET_LOCATION_STATE',
        payload: {
          userLocation: {
            lat: preset.lat,
            lng: preset.lng,
            accuracy: null,
            timestamp: Date.now(),
            readingsCount: 0,
            timeSinceFirstMs: null,
            house_number: '',
            road: '',
            neighbourhood: '',
            locality: '',
            city: preset.city,
            state: preset.state,
            postcode: '',
            formattedAddress: `${preset.city}, ${preset.state}`,
            source: 'manual',
          },
          locationStatus: 'manual',
          locationError: null,
          locationDetecting: false,
          locationProgress: null,
          addressLoading: false,
          addressError: null,
          userAddressDetails: {
            ...currentDetails,
            city: preset.city,
            state: preset.state,
          },
        },
      });

      if (!silent) {
        showToast({
          title: `Approximate: ${preset.city}`,
          description: 'Showing shops sorted from city center.',
          variant: 'success',
        });
      }
      return true;
    },
    [dispatch, showToast]
  );

  const setManualPincode = useCallback(
    (pincode) => {
      const clean = String(pincode || '').trim();
      if (!isValidIndianPincode(clean)) return null;
      const preset = resolveCityByPincode(clean);
      if (!preset) return null;

      lookupSeqRef.current += 1;
      const currentDetails = addressDetailsRef.current;

      dispatch({
        type: 'SET_LOCATION_STATE',
        payload: {
          userLocation: {
            lat: preset.lat,
            lng: preset.lng,
            accuracy: null,
            timestamp: Date.now(),
            readingsCount: 0,
            timeSinceFirstMs: null,
            house_number: '',
            road: '',
            neighbourhood: '',
            locality: '',
            city: preset.city,
            state: preset.state,
            postcode: clean,
            formattedAddress: `${preset.city}, ${preset.state} ${clean}`,
            source: 'manual',
          },
          locationStatus: 'manual',
          locationError: null,
          locationDetecting: false,
          locationProgress: null,
          addressLoading: false,
          addressError: null,
          userAddressDetails: {
            ...currentDetails,
            city: preset.city,
            state: preset.state,
            pincode: clean,
          },
        },
      });

      showToast({
        title: `Approximate: ${preset.city} (${clean})`,
        description: 'Showing shops sorted from city center.',
        variant: 'success',
      });
      return preset;
    },
    [dispatch, showToast]
  );

  const updateAddressDetails = useCallback(
    (partial) => {
      dispatch({
        type: 'SET_ADDRESS_DETAILS',
        payload: partial,
      });
    },
    [dispatch]
  );

  const saveDeliveryAddress = useCallback(
    (details) => {
      const currentDetails = addressDetailsRef.current;
      const loc = state.userLocation;

      const houseNumber = String(
        details?.houseNumber ?? currentDetails.houseNumber ?? ''
      ).trim();
      const buildingName = String(
        details?.buildingName ?? currentDetails.buildingName ?? ''
      ).trim();
      const road = String(
        details?.road ?? currentDetails.road ?? loc.road ?? ''
      ).trim();
      const area = String(
        details?.area ??
          currentDetails.area ??
          loc.neighbourhood ??
          loc.locality ??
          ''
      ).trim();
      const landmark = String(
        details?.landmark ?? currentDetails.landmark ?? ''
      ).trim();
      const pincode = String(
        details?.pincode ?? currentDetails.pincode ?? loc.postcode ?? ''
      ).trim();

      if (!houseNumber) {
        return {
          ok: false,
          error: 'Enter your house or flat number for exact delivery.',
        };
      }

      if (!isValidIndianPincode(pincode)) {
        return {
          ok: false,
          error: 'Enter a valid 6-digit PIN code starting with 1 to 9.',
        };
      }

      const city = String(
        details?.city ??
          currentDetails.city ??
          loc.city ??
          resolveCityByPincode(pincode)?.city ??
          ''
      ).trim();

      const stateName = String(
        details?.state ??
          currentDetails.state ??
          loc.state ??
          resolveCityByPincode(pincode)?.state ??
          'India'
      ).trim();

      if (!city) {
        return {
          ok: false,
          error: 'Enter or detect your city before saving.',
        };
      }

      const streetParts = [
        houseNumber,
        buildingName,
        road,
        area,
        landmark ? `Near ${landmark}` : '',
      ].filter(Boolean);

      const street = streetParts.join(', ');
      const statusLabel =
        getAddressStatusLabel(loc) || 'Approximate';

      dispatch({
        type: 'SAVE_LOCATION_ADDRESS',
        payload: {
          id: 'addr-current-location',
          label: details?.label?.trim() || 'Current Delivery Spot',
          fullName: state.user.name || 'Collector',
          phone: state.user.phone || '',
          houseNumber,
          buildingName,
          road,
          area,
          landmark,
          street,
          city,
          state: stateName || 'India',
          pincode,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          addressStatus: statusLabel,
          isDefault: true,
        },
      });

      showToast({
        title: 'Delivery address saved',
        description: `${street}, ${city} — ${pincode}`,
        variant: 'success',
      });

      return { ok: true };
    },
    [dispatch, showToast, state.user.name, state.user.phone, state.userLocation]
  );

  const address = {
    house_number: state.userLocation.house_number || '',
    road: state.userLocation.road || '',
    neighbourhood: state.userLocation.neighbourhood || '',
    locality: state.userLocation.locality || '',
    city: state.userLocation.city || '',
    state: state.userLocation.state || '',
    postcode: state.userLocation.postcode || '',
    formatted: state.userLocation.formattedAddress || '',
  };

  const addressStatusLabel = getAddressStatusLabel(state.userLocation);

  return {
    status: state.locationStatus,
    location: state.userLocation,
    address,
    addressDetails: state.userAddressDetails,
    addressLoading: state.addressLoading,
    addressError: state.addressError,
    addressStatusLabel,
    source: state.userLocation.source,
    detecting: state.locationDetecting,
    progress: state.locationProgress,
    requestLocation,
    cancelDetection,
    setLocationOnMap,
    setManualCity,
    setManualPincode,
    updateAddressDetails,
    saveDeliveryAddress,
    error: state.locationError,
  };
}
