import type { Location } from '../types/locations';
import { SITE_URL } from '../consts';

export const fetchLocation = async (
    postalCode: string,
    signal?: AbortSignal
): Promise<Location> => {
    const cleanPostalCode = postalCode.trim();
    if (!/^\d{5}$/.test(cleanPostalCode)) {
        throw new Error('Código postal inválido');
    }

    const url = `${SITE_URL}/api/v1/locations/get-postal-address/?postal_code=${encodeURIComponent(cleanPostalCode)}`;

    let res: Response;
    try {
        res = await fetch(url, { signal });
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw error;
        }
        throw new Error(
            `Network error while fetching postal location: ${error instanceof Error ? error.message : String(error)}`
        );
    }

    if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText} while fetching postal location`);
    }

    let location: Location;
    try {
        location = (await res.json()) as Location;
    } catch (error) {
        throw new Error(
            `Invalid JSON response while fetching postal location: ${error instanceof Error ? error.message : String(error)}`
        );
    }

    if (!location || typeof location !== 'object' || !Array.isArray(location.neighborhoods)) {
        throw new Error('Unexpected location payload shape from API');
    }

    return location;
};