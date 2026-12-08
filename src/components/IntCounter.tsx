import type { MouseEvent } from 'react';

type Props = {
    handleSubtract: () => void;
    handleAdd: () => void;
    saveItem: (e: MouseEvent<HTMLButtonElement>) => void;
    quantity: number;
    price: number;
    unit: string;
};

function pluralizeUnit(unit: string): string {
    if (!unit) return '';
    return /[aeiouáéíóú]$/i.test(unit) ? `${unit}s` : `${unit}es`;
}

const IntCounter = ({ handleSubtract, handleAdd, saveItem, price, quantity, unit }: Props) => {
    const formattedPrice = Number.isFinite(price) ? price.toFixed(2) : '0.00';

    return (
        <div className="flex items-center justify-between">
            <span className="text-3xl font-bold text-gray-900 mr-1 dark:text-white">
                ${formattedPrice}
            </span>
            <button
                type="button"
                aria-label="Disminuir cantidad"
                disabled={quantity <= 1}
                className="text-white border px-3 py-2 text-xl bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 dark:text-white"
                onClick={handleSubtract}
            >
                -
            </button>
            <button
                type="button"
                onClick={saveItem}
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-md px-5 py-2.5 text-center sm:text-large dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >
                {quantity > 1 ? `Agregar ${quantity} ${pluralizeUnit(unit)}` : 'Agregar a carrito'}
            </button>
            <button
                type="button"
                aria-label="Aumentar cantidad"
                className="text-white border px-3 py-2 text-xl bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg hover:bg-blue-800"
                onClick={handleAdd}
            >
                +
            </button>
        </div>
    );
};

export default IntCounter;