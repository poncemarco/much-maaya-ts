import { map } from 'nanostores';
import { type OutterItem } from "./types/api";

export type TicketItem = {
    id: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
    thumbnail: string;
    unit: string;
};

export type TicketItemdisplayInfo = Pick<
    TicketItem,
    'id' | 'name' | 'price' | 'quantity' | 'imageUrl' | 'thumbnail' | 'unit'
>;

export type OutterItemDisplayInfo = Pick<
    OutterItem,
    'name' | 'description' | 'quantityDescription'
>;

export const ticketItems = map<Partial<Record<string, TicketItem>>>({});

export const OutterItems = map<Partial<Record<string, OutterItem>>>({});

export function sanitizeImageUrl(url: unknown): string {
    if (typeof url !== 'string') {
        return '';
    }
    const trimmed = url.trim();
    if (!trimmed) {
        return '';
    }
    if (
        trimmed.startsWith('https://') ||
        trimmed.startsWith('http://') ||
        (trimmed.startsWith('/') && !trimmed.startsWith('//'))
    ) {
        return trimmed;
    }
    return '';
}

function normalizeQuantity(quantity: number): number {
    return Number(quantity.toFixed(4));
}

export function getDefinedValues<T>(record: Partial<Record<string, T>>): T[] {
    return Object.values(record).filter((entry): entry is T => entry !== undefined);
}

export function addTicketItem({
    id,
    name,
    quantity,
    price,
    imageUrl,
    thumbnail,
    unit,
}: TicketItem) {
    if (!id || !Number.isFinite(quantity) || quantity <= 0) {
        return;
    }
    const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
    const existingEntry = ticketItems.get()[id];
    if (existingEntry) {
        ticketItems.setKey(id, {
            ...existingEntry,
            quantity: normalizeQuantity(existingEntry.quantity + quantity),
        });
    } else {
        ticketItems.setKey(id, {
            id,
            name,
            price: safePrice,
            quantity: normalizeQuantity(quantity),
            imageUrl,
            thumbnail,
            unit,
        });
    }
}

export function updateTicketItemQuantity(id: string, quantity: number) {
    if (!id || !Number.isFinite(quantity)) {
        return;
    }
    if (quantity <= 0) {
        removeTicketItem(id);
        return;
    }
    const existingEntry = ticketItems.get()[id];
    if (!existingEntry) {
        return;
    }
    ticketItems.setKey(id, {
        ...existingEntry,
        quantity: normalizeQuantity(quantity),
    });
}

export function addOutterItem({
    name,
    description,
    quantityDescription,
}: OutterItem) {
    const trimmedName = name.trim();
    if (!trimmedName) {
        return;
    }
    const trimmedDescription = description.trim();
    const trimmedQuantity = quantityDescription.trim();
    const existingEntry = OutterItems.get()[trimmedName];

    if (existingEntry) {
        const mergedQuantity = [existingEntry.quantityDescription, trimmedQuantity]
            .filter(Boolean)
            .join(', ');
        OutterItems.setKey(trimmedName, {
            ...existingEntry,
            description: trimmedDescription || existingEntry.description,
            quantityDescription: mergedQuantity,
        });
    } else {
        OutterItems.setKey(trimmedName, {
            name: trimmedName,
            description: trimmedDescription,
            quantityDescription: trimmedQuantity,
        });
    }
}

export function removeTicketItem(id: string) {
    ticketItems.setKey(id, undefined);
}

export function removeOutterItem(name: string) {
    OutterItems.setKey(name, undefined);
}

export function clearTicket() {
    ticketItems.set({});
    OutterItems.set({});
}