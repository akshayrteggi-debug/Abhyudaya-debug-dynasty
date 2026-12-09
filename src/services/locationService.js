const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';

export const hasGoogleMapsApiKey = Boolean(
  GOOGLE_MAPS_API_KEY && !GOOGLE_MAPS_API_KEY.includes('your_')
);

export function getGoogleMapsApiKey() {
  return GOOGLE_MAPS_API_KEY;
}

let googleScriptPromise = null;

export function loadGoogleMapsSdk(apiKey = GOOGLE_MAPS_API_KEY) {
  if (!apiKey || apiKey.includes('your_')) {
    return Promise.reject(new Error('Google Maps API key is not configured.'));
  }
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-nammafix-gmaps="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.google?.maps) resolve(window.google.maps);
        else reject(new Error('Google Maps failed to initialize.'));
      });
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load Google Maps script.'))
      );
      return;
    }

    const script = document.createElement('script');
    script.dataset.nammafixGmaps = 'true';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error('Google Maps failed to initialize.'));
    };
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error('Failed to load Google Maps script.'));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export async function attachPlacesAutocomplete(inputEl, onSelect) {
  if (!hasGoogleMapsApiKey || !inputEl) return () => {};
  try {
    const maps = await loadGoogleMapsSdk(GOOGLE_MAPS_API_KEY);
    if (!maps?.places?.Autocomplete) return () => {};

    const autocomplete = new maps.places.Autocomplete(inputEl, {
      componentRestrictions: { country: 'in' },
      fields: ['formatted_address', 'geometry', 'name', 'address_components'],
    });

    const listener = autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      const loc = place?.geometry?.location;
      if (!loc) return;

      const parsed = parseGoogleAddressComponents(place);
      const lat = Number(loc.lat().toFixed(6));
      const lng = Number(loc.lng().toFixed(6));
      const fullAddress =
        place.formatted_address ||
        [place.name, parsed.shortLabel].filter(Boolean).join(', ') ||
        `${lat}, ${lng}`;

      onSelect({
        lat,
        lng,
        fullAddress,
        shortLabel: place.name || parsed.shortLabel || `${lat}, ${lng}`,
        wardGuess: parsed.wardGuess || '',
      });
    });

    return () => {
      if (maps?.event && listener) {
        maps.event.removeListener(listener);
      }
    };
  } catch {
    return () => {};
  }
}

function parseGoogleAddressComponents(result) {
  const components = result?.address_components || [];
  const findType = (...types) =>
    components.find((c) => types.some((t) => c.types?.includes(t)))?.long_name || '';

  const streetNumber = findType('street_number');
  const route = findType('route');
  const sublocality =
    findType('sublocality_level_2', 'sublocality_level_1', 'sublocality', 'neighborhood') || '';
  const city = findType('locality', 'administrative_area_level_2') || '';

  const streetPart = [streetNumber, route].filter(Boolean).join(' ').trim();
  const shortLabel =
    [streetPart || sublocality, city].filter(Boolean).join(', ') ||
    result?.formatted_address?.split(',').slice(0, 2).join(', ') ||
    '';

  return {
    fullAddress: result?.formatted_address || '',
    shortLabel,
    wardGuess: sublocality || city,
  };
}

async function googleReverseGeocode(lat, lng) {
  if (!hasGoogleMapsApiKey) return null;

  // Prefer loaded JS SDK Geocoder to avoid CORS/referrer issues on browser-restricted keys
  if (window.google?.maps?.Geocoder) {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const response = await geocoder.geocode({ location: { lat, lng } });
      const first = response?.results?.[0];
      if (first) return parseGoogleAddressComponents(first);
    } catch {
      // Fall back to REST or Nominatim
    }
  }

  try {
    const resp = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${encodeURIComponent(
        GOOGLE_MAPS_API_KEY
      )}`
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    if (data?.status === 'OK' && data?.results?.[0]) {
      return parseGoogleAddressComponents(data.results[0]);
    }
  } catch {
    // Fall back to Nominatim
  }
  return null;
}

async function googleForwardGeocode(query) {
  if (!hasGoogleMapsApiKey) return null;

  if (window.google?.maps?.Geocoder) {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const response = await geocoder.geocode({
        address: query,
        region: 'IN',
      });
      const first = response?.results?.[0];
      const loc = first?.geometry?.location;
      if (first && loc) {
        const parsed = parseGoogleAddressComponents(first);
        return {
          lat: Number(loc.lat().toFixed(6)),
          lng: Number(loc.lng().toFixed(6)),
          ...parsed,
        };
      }
    } catch {
      // Fall back
    }
  }

  try {
    const resp = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        query
      )}&region=in&key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}`
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const first = data?.results?.[0];
    const loc = first?.geometry?.location;
    if (data?.status === 'OK' && first && loc) {
      const parsed = parseGoogleAddressComponents(first);
      return {
        lat: Number(Number(loc.lat).toFixed(6)),
        lng: Number(Number(loc.lng).toFixed(6)),
        ...parsed,
      };
    }
  } catch {
    // Fall back
  }
  return null;
}

export async function reverseGeocode(lat, lng) {
  const gResult = await googleReverseGeocode(lat, lng);
  if (gResult) return gResult;

  try {
    const resp = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const addr = data?.address || {};
    const shortLabel =
      [
        addr.road || addr.neighbourhood || addr.suburb,
        addr.city || addr.town || addr.village || addr.state_district,
      ]
        .filter(Boolean)
        .join(', ') ||
      data?.display_name?.split(',').slice(0, 2).join(', ') ||
      '';

    return {
      fullAddress: data?.display_name || '',
      shortLabel,
      wardGuess:
        addr.suburb ||
        addr.neighbourhood ||
        addr.city_district ||
        addr.city ||
        addr.town ||
        '',
    };
  } catch {
    return null;
  }
}

export async function searchPlaceOnMap(query) {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // Check if user pasted a Google Maps link or raw coordinates
  const parsed = parseGoogleMapsCoordinates(trimmed);
  if (parsed) {
    const geo = await reverseGeocode(parsed.lat, parsed.lng);
    return {
      lat: parsed.lat,
      lng: parsed.lng,
      fullAddress: geo?.fullAddress || `${parsed.lat}, ${parsed.lng}`,
      shortLabel: geo?.shortLabel || `${parsed.lat}, ${parsed.lng}`,
      wardGuess: geo?.wardGuess || '',
    };
  }

  // Prefer Google Geocoding when configured
  const gFound = await googleForwardGeocode(trimmed);
  if (gFound) return gFound;

  const resp = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(
      trimmed
    )}`
  );
  if (!resp.ok) return null;
  const results = await resp.json();
  if (!Array.isArray(results) || results.length === 0) return null;

  const first = results[0];
  const lat = Number(Number(first.lat).toFixed(6));
  const lng = Number(Number(first.lon).toFixed(6));
  const addr = first.address || {};
  const shortLabel =
    [addr.road || addr.neighbourhood || addr.suburb, addr.city || addr.town || addr.state]
      .filter(Boolean)
      .join(', ') || first.display_name.split(',').slice(0, 2).join(', ');

  return {
    lat,
    lng,
    fullAddress: first.display_name,
    shortLabel,
    wardGuess: addr.suburb || addr.neighbourhood || addr.city || addr.town || '',
  };
}

export function parseGoogleMapsCoordinates(input = '') {
  const str = String(input).trim();
  if (!str) return null;

  // Matches @lat,lng | ?q=lat,lng | ?ll=lat,lng | !3dlat!4dlng | /search/lat,lng | raw "lat, lng"
  const patterns = [
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|center|destination|origin)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /\/(?:search|place)\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/,
  ];

  for (const pat of patterns) {
    const m = str.match(pat);
    if (m) {
      const lat = Number(Number(m[1]).toFixed(6));
      const lng = Number(Number(m[2]).toFixed(6));
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { lat, lng };
      }
    }
  }
  return null;
}

export function getGoogleMapsLink(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function getGoogleMapsEmbedUrl(lat, lng, zoom = 19, mapType = 'm') {
  return `https://maps.google.com/maps?ll=${lat},${lng}&q=loc:${lat},${lng}&t=${mapType}&z=${zoom}&output=embed`;
}

function getBrowserPosition(options) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(Object.assign(new Error('Geolocation unsupported'), { code: 0 }));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

function watchBestPosition(maxWaitMs = 2200) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(Object.assign(new Error('Geolocation unsupported'), { code: 0 }));
      return;
    }

    let bestPos = null;
    let settled = false;
    let watchId = null;

    const finish = (pos) => {
      if (settled) return;
      settled = true;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      resolve(pos);
    };

    const timer = setTimeout(() => {
      if (bestPos) {
        finish(bestPos);
      } else if (!settled) {
        settled = true;
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        reject(Object.assign(new Error('Location timeout'), { code: 3 }));
      }
    }, maxWaitMs);

    // Fast parallel kick so the first fix never stalls for 6+ seconds
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (
          !bestPos ||
          (pos.coords.accuracy && pos.coords.accuracy < (bestPos.coords.accuracy || Infinity))
        ) {
          bestPos = pos;
        }
        if (pos.coords.accuracy && pos.coords.accuracy <= 60) {
          clearTimeout(timer);
          finish(pos);
        }
      },
      () => {
        // Ignore; watchPosition handles final error if needed
      },
      { enableHighAccuracy: false, maximumAge: 10000, timeout: 1800 }
    );

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (
          !bestPos ||
          (pos.coords.accuracy && pos.coords.accuracy < (bestPos.coords.accuracy || Infinity))
        ) {
          bestPos = pos;
        }
        if (pos.coords.accuracy && pos.coords.accuracy <= 60) {
          clearTimeout(timer);
          finish(pos);
        }
      },
      (err) => {
        clearTimeout(timer);
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        if (bestPos) {
          finish(bestPos);
        } else if (!settled) {
          settled = true;
          reject(err);
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 8000 }
    );
  });
}

/**
 * Multi-stage exact location finder:
 * 1. High-accuracy GPS/Wi-Fi watchPosition
 * 2. Browser Wi-Fi/network positioning (enableHighAccuracy: false — fixes Windows laptops without GPS)
 * 3. Google Geolocation API (if VITE_GOOGLE_MAPS_API_KEY is configured)
 * 4. IP-based city fallback (clearly marked as approximate)
 */
export async function detectExactLocation() {
  const formatResult = async (latRaw, lngRaw, accuracy, source, notice = '') => {
    const lat = Number(Number(latRaw).toFixed(6));
    const lng = Number(Number(lngRaw).toFixed(6));
    const geo = await reverseGeocode(lat, lng);
    return {
      lat,
      lng,
      accuracy: accuracy ? Math.round(accuracy) : null,
      source,
      label: geo?.shortLabel || `${lat}, ${lng}`,
      fullAddress: geo?.fullAddress || `Lat ${lat}, Lng ${lng}`,
      wardGuess: geo?.wardGuess || '',
      notice,
      updatedAt: Date.now(),
    };
  };

  // Stage 1: Fast GPS / fine watch (sub-2.2s initial lock)
  try {
    const pos = await watchBestPosition(2200);
    const acc = pos.coords.accuracy;
    const notice =
      acc && acc > 150
        ? `Location detected with ±${Math.round(acc)} m radius. Drag the pin or search your street for exact placement.`
        : '';
    return await formatResult(
      pos.coords.latitude,
      pos.coords.longitude,
      acc,
      'gps',
      notice
    );
  } catch (err) {
    if (err?.code === 1) {
      throw new Error(
        'Location permission is blocked in your browser. Click the lock/location icon next to the address bar, set Location to Allow, and try again.'
      );
    }
  }

  // Stage 2: Standard Wi-Fi/Network browser positioning (works on many Windows PCs where high-accuracy fails)
  try {
    const pos = await getBrowserPosition({
      enableHighAccuracy: false,
      maximumAge: 30000,
      timeout: 8000,
    });
    return await formatResult(
      pos.coords.latitude,
      pos.coords.longitude,
      pos.coords.accuracy,
      'wifi',
      'Located via browser Wi-Fi positioning. You can drag the pin or paste a Google Maps link to fine-tune.'
    );
  } catch (err) {
    if (err?.code === 1) {
      throw new Error(
        'Location permission is blocked in your browser. Allow Location access and try again.'
      );
    }
  }

  // Stage 3: Google Geolocation API (if key configured)
  if (hasGoogleMapsApiKey) {
    try {
      const gResp = await fetch(
        `https://www.googleapis.com/geolocation/v1/geolocate?key=${encodeURIComponent(
          GOOGLE_MAPS_API_KEY
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ considerIp: true }),
        }
      );
      if (gResp.ok) {
        const gData = await gResp.json();
        if (gData?.location) {
          return await formatResult(
            gData.location.lat,
            gData.location.lng,
            gData.accuracy,
            'google_geo',
            'Located via Google Geolocation API.'
          );
        }
      }
    } catch {
      // Continue to IP fallback
    }
  }

  // Stage 4: IP fallback (city-level)
  try {
    const ipResp = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (ipResp.ok) {
      const ipData = await ipResp.json();
      const lat = Number(ipData.latitude);
      const lng = Number(ipData.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        return await formatResult(
          lat,
          lng,
          null,
          'ip',
          'Device GPS/Windows Location Services is disabled, so only your approximate ISP city was detected. Enable Windows Location Services or search your exact street / paste a Google Maps link below.'
        );
      }
    }
  } catch {
    // Ignore
  }

  throw new Error(
    'Unable to detect your location. Enable Windows Location Services or search your street / paste a Google Maps link.'
  );
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function checkGeolocationPermission() {
  if (!navigator.permissions?.query) return 'unknown';
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    return status.state; // 'granted' | 'prompt' | 'denied'
  } catch {
    return 'unknown';
  }
}

/**
 * Starts continuous real-time GPS/Wi-Fi live tracking with instant first lock
 * and accuracy-filtered refinement. Returns a stop() cleanup function.
 */
export function startLiveLocationWatch(onUpdate, onError = null) {
  if (!navigator.geolocation) {
    if (onError) onError(new Error('Geolocation is not supported by your browser.'));
    return () => {};
  }

  let stopped = false;
  let lastGeocoded = null;
  let cachedGeo = null;
  let bestAccuracy = Infinity;
  let lastAccepted = null;
  let hasAnyFix = false;

  const handlePos = async (pos) => {
    if (stopped) return;
    const lat = Number(Number(pos.coords.latitude).toFixed(6));
    const lng = Number(Number(pos.coords.longitude).toFixed(6));
    const accuracy = pos.coords.accuracy ? Math.round(pos.coords.accuracy) : null;

    // Filter out worse/noisy readings unless user clearly moved outside previous radius
    if (lastAccepted && accuracy) {
      const movedMeters = haversineMeters(lastAccepted.lat, lastAccepted.lng, lat, lng);
      const isBetterAccuracy = accuracy <= bestAccuracy * 1.15;
      const clearlyMoved = movedMeters >= Math.max(accuracy, 15);
      if (!isBetterAccuracy && !clearlyMoved) {
        return;
      }
    }

    hasAnyFix = true;
    lastAccepted = { lat, lng };
    if (accuracy && accuracy < bestAccuracy) {
      bestAccuracy = accuracy;
    }

    const source = accuracy && accuracy <= 150 ? 'gps' : 'wifi';
    const basePayload = {
      lat,
      lng,
      accuracy,
      heading: pos.coords.heading ?? null,
      speed: pos.coords.speed ?? null,
      source,
      label: cachedGeo?.shortLabel || `${lat}, ${lng}`,
      fullAddress: cachedGeo?.fullAddress || `Lat ${lat}, Lng ${lng}`,
      wardGuess: cachedGeo?.wardGuess || '',
      notice:
        accuracy && accuracy > 150
          ? `Live tracking active (±${accuracy} m). If your spot looks slightly off, switch to "Correct Exact Spot" to click or drag the pin directly.`
          : '',
      updatedAt: Date.now(),
      isLiveWatch: true,
    };

    onUpdate(basePayload);
    saveCachedLiveLocation(basePayload);

    const movedEnough =
      !lastGeocoded || haversineMeters(lastGeocoded.lat, lastGeocoded.lng, lat, lng) >= 25;

    if (movedEnough) {
      lastGeocoded = { lat, lng };
      const geo = await reverseGeocode(lat, lng);
      if (!stopped && geo) {
        cachedGeo = geo;
        const enriched = {
          ...basePayload,
          label: geo.shortLabel || `${lat}, ${lng}`,
          fullAddress: geo.fullAddress || `Lat ${lat}, Lng ${lng}`,
          wardGuess: geo.wardGuess || '',
        };
        saveCachedLiveLocation(enriched);
        onUpdate(enriched);
      }
    }
  };

  // Immediate fast reading using OS-cached Wi-Fi/GPS (resolves in ~50-500ms)
  navigator.geolocation.getCurrentPosition(
    handlePos,
    () => {},
    { enableHighAccuracy: false, maximumAge: 300000, timeout: 6000 }
  );

  // Fast 2.5s fallback if OS Location Services hasn't responded yet
  const fastFallbackTimer = setTimeout(async () => {
    if (stopped || hasAnyFix) return;
    if (hasGoogleMapsApiKey) {
      try {
        const gResp = await fetch(
          `https://www.googleapis.com/geolocation/v1/geolocate?key=${encodeURIComponent(
            GOOGLE_MAPS_API_KEY
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ considerIp: true }),
          }
        );
        if (gResp.ok && !stopped && !hasAnyFix) {
          const gData = await gResp.json();
          if (gData?.location) {
            const lat = Number(Number(gData.location.lat).toFixed(6));
            const lng = Number(Number(gData.location.lng).toFixed(6));
            const geo = await reverseGeocode(lat, lng);
            if (!stopped && !hasAnyFix) {
              onUpdate({
                lat,
                lng,
                accuracy: gData.accuracy ? Math.round(gData.accuracy) : null,
                source: 'google_geo',
                label: geo?.shortLabel || `${lat}, ${lng}`,
                fullAddress: geo?.fullAddress || `Lat ${lat}, Lng ${lng}`,
                wardGuess: geo?.wardGuess || '',
                notice: 'Located quickly via Google Geolocation; waiting for finer GPS...',
                updatedAt: Date.now(),
                isLiveWatch: true,
              });
            }
          }
        }
      } catch {
        // Ignore; watchPosition continues
      }
    }
  }, 2500);

  // Continuous high-accuracy stream
  const watchId = navigator.geolocation.watchPosition(
    handlePos,
    async (err) => {
      if (stopped) return;
      if (err?.code === 1) {
        clearTimeout(fastFallbackTimer);
        if (onError) {
          onError(
            new Error(
              'Location permission is blocked. Click the lock/location icon in your address bar, allow Location access, and try again.'
            )
          );
        }
        return;
      }
      if (!hasAnyFix) {
        try {
          const fallback = await detectExactLocation();
          if (!stopped && fallback) onUpdate(fallback);
        } catch (fallbackErr) {
          if (!stopped && onError) {
            onError(fallbackErr);
          }
        }
      }
    },
    {
      enableHighAccuracy: true,
      maximumAge: 60000,
      timeout: 10000,
    }
  );

  return () => {
    stopped = true;
    clearTimeout(fastFallbackTimer);
    navigator.geolocation.clearWatch(watchId);
  };
}

const LIVE_LOC_CACHE_KEY = 'nammafix_last_live_loc';

function saveCachedLiveLocation(payload) {
  try {
    if (!payload || typeof payload.lat !== 'number' || typeof payload.lng !== 'number') return;
    localStorage.setItem(LIVE_LOC_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function getCachedLiveLocation(maxAgeMs = 30 * 60 * 1000) {
  try {
    const raw = localStorage.getItem(LIVE_LOC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.lat !== 'number' ||
      typeof parsed.lng !== 'number' ||
      !parsed.updatedAt ||
      Date.now() - parsed.updatedAt > maxAgeMs
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
