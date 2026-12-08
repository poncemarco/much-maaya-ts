import { useCallback, useState, type MouseEvent } from 'react';
import {
    addTicketItem,
    sanitizeImageUrl,
    type TicketItemdisplayInfo,
} from '../ticketStore';
import type { Image, ImagePath } from '../types/api';
import Toast from './Toast.tsx';
import IntCounter from './IntCounter.tsx';
import FloatCounter from './FloatCounter.tsx';

type CatalogImageProp = Image | ImagePath | string | undefined;

type Props = {
    name: string;
    price: number;
    image: CatalogImageProp;
    id: string;
    unit: string;
    category: string;
};

function resolveImagePaths(image: CatalogImageProp): { primary: string; thumbnail: string } {
    if (!image) {
        return { primary: '', thumbnail: '' };
    }
    if (typeof image === 'string') {
        const safeUrl = sanitizeImageUrl(image);
        return { primary: safeUrl, thumbnail: safeUrl };
    }
    if ('image_path' in image && image.image_path) {
        return {
            primary: sanitizeImageUrl(image.image_path.primary),
            thumbnail: sanitizeImageUrl(image.image_path.thumbnail),
        };
    }
    if ('primary' in image) {
        return {
            primary: sanitizeImageUrl(image.primary),
            thumbnail: sanitizeImageUrl(image.thumbnail),
        };
    }
    return { primary: '', thumbnail: '' };
}

export default function CardCatalog({ name, price, image, id, unit, category }: Props) {
    const [quantity, setQuantity] = useState(1);
    const [showToast, setShowToast] = useState(false);
    const [toastKey, setToastKey] = useState(0);
    const [lastQuantity, setLastQuantity] = useState(0);

    const { primary, thumbnail } = resolveImagePaths(image);

    const item: TicketItemdisplayInfo = {
        id,
        name,
        price,
        quantity,
        imageUrl: primary,
        unit,
        thumbnail,
    };

    const handleAdd = () => {
        setQuantity((prev) => (Number.isFinite(prev) && prev >= 1 ? prev + 1 : 1));
    };

    const handleSubtract = () => {
        setQuantity((prev) => (!Number.isFinite(prev) || prev <= 1 ? 1 : prev - 1));
    };

    const handleToastClose = useCallback(() => {
        setShowToast(false);
    }, []);

    const saveItem = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const effectiveQuantity = Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
        addTicketItem({
            ...item,
            quantity: effectiveQuantity,
        });
        setLastQuantity(effectiveQuantity);
        setToastKey((prev) => prev + 1);
        setShowToast(true);
        setQuantity(1);
    };

    return (
        <div className="relative item-center w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
            {primary && (
                <img
                    className="p-8 rounded-t-lg"
                    src={primary}
                    alt={name || 'Producto'}
                />
            )}
            {item.unit === 'KG' && quantity > 0 ? (
                <span className="absolute top-3 right-3 bg-blue-700 text-white px-2 py-2 rounded-full">
                    {quantity} KGS
                </span>
            ) : (
                quantity > 1 && (
                    <span className="absolute top-3 right-3 bg-blue-700 text-white px-2 py-2 rounded-full">
                        {quantity}
                    </span>
                )
            )}
            <div className="px-5 pb-5">
                <h2 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-white">
                    {name}
                </h2>
                <div className="flex items-center mt-2.5 mb-5">
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                        <p className='text-gray-900 dark:text-white'>{category}</p>
                    </div>
                    <span className="text-gray-900 bg-blue-100 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-blue-200 dark:text-blue-800 ms-3">
                        {unit}
                    </span>
                </div>
                {item.unit === 'KG' ? (
                    <FloatCounter
                        item={item}
                        setQuantity={setQuantity}
                        saveItem={saveItem}
                        price={price}
                    />
                ) : (
                    <IntCounter
                        handleSubtract={handleSubtract}
                        quantity={quantity}
                        unit={unit}
                        handleAdd={handleAdd}
                        saveItem={saveItem}
                        price={price}
                    />
                )}
            </div>
            {showToast && (
                <Toast
                    key={toastKey}
                    name={name}
                    quantity={lastQuantity}
                    itsKg={unit === "KG"}
                    onClose={handleToastClose}
                />
            )}
        </div>
    );
}