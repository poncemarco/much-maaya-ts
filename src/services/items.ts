import { type Datum, type Items } from '../types/api';
import { SITE_URL } from '../consts';
import type { Categories } from '../types/categories';

async function fetchJson<T>(url: string, context: string): Promise<T> {
    let res: Response;
    try {
        res = await fetch(url);
    } catch (error) {
        throw new Error(
            `Network error while ${context}: ${error instanceof Error ? error.message : String(error)}`
        );
    }

    if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText} while ${context}`);
    }

    try {
        return (await res.json()) as T;
    } catch (error) {
        throw new Error(
            `Invalid JSON response while ${context}: ${error instanceof Error ? error.message : String(error)}`
        );
    }
}

export const fetchItems = async (): Promise<Datum[]> => {
    const payload = await fetchJson<Items>(
        `${SITE_URL}/api/v1/items/?page_size=500`,
        'fetching items'
    );
    if (!payload || !Array.isArray(payload.results)) {
        throw new Error('Unexpected items payload shape from API');
    }
    return payload.results;
};

export const fetchItem = async ({ id }: { id: string }): Promise<Datum> => {
    const trimmedId = id.trim();
    if (!trimmedId) {
        throw new Error('Item ID is required');
    }
    const item = await fetchJson<Datum>(
        `${SITE_URL}/api/v1/items/${encodeURIComponent(trimmedId)}/`,
        `fetching item ${trimmedId}`
    );
    if (!item || typeof item !== 'object') {
        throw new Error('Unexpected item payload shape from API');
    }
    return item;
};

export const fetchCategories = async (): Promise<Categories[]> => {
    const categories = await fetchJson<Categories[]>(
        `${SITE_URL}/api/v1/categories/`,
        'fetching categories'
    );
    if (!Array.isArray(categories)) {
        throw new Error('Unexpected categories payload shape from API');
    }
    return [...categories].sort((a, b) => b.number_of_items - a.number_of_items);
};

