import { type IDQuantityList, type OutterItem, type NewOrder } from '../types/api';
import { SITE_URL } from '../consts';
import type { OrderResponse } from '../types/orders';

const FAILED_ORDER_RESPONSE: OrderResponse = {
    success: false,
    id: null,
    discount: null,
};

export const sendOrder = async (order: NewOrder): Promise<OrderResponse> => {
    const { user, items, outterItems, couppon, address } = order;
    const url = `${SITE_URL}/api/v1/orders/`;

    const ticket: IDQuantityList[] = items.map((ticketItem) => ({
        id: ticketItem.id,
        quantity: ticketItem.quantity,
    }));

    const sanitizedOutterItems: OutterItem[] = outterItems.map((outterItem) => ({
        name: outterItem.name,
        quantityDescription: outterItem.quantityDescription,
        description: outterItem.description,
    }));

    const data: NewOrder = {
        items: ticket,
        outterItems: sanitizedOutterItems,
        phone: user.phone,
        name: user.name,
        email: user.email,
        user,
        couppon,
        address,
    };

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            return FAILED_ORDER_RESPONSE;
        }

        const payload: unknown = await res.json();
        if (typeof payload !== 'object' || payload === null) {
            return FAILED_ORDER_RESPONSE;
        }

        const parsed = payload as { id?: number | null; discount?: number | null };
        return {
            success: true,
            id: parsed.id ?? null,
            discount: parsed.discount ?? null,
        };
    } catch (error) {
        console.error('Error sending order:', error);
        return FAILED_ORDER_RESPONSE;
    }
};