import { useEffect, useId, useState, type ChangeEvent, type MouseEvent } from 'react';
import type { TicketItemdisplayInfo } from '../ticketStore';

type Props = {
    setQuantity: (quantity: number) => void;
    saveItem: (e: MouseEvent<HTMLButtonElement>) => void;
    price: number;
    item: TicketItemdisplayInfo;
};

const Counter = ({ setQuantity, saveItem, price, item }: Props) => {
    const inputId = useId();
    const [inputValue, setInputValue] = useState(() => String(item.quantity));

    useEffect(() => {
        const numericInput = parseFloat(inputValue);
        if (inputValue === '' && item.quantity === 0) {
            return;
        }
        if (numericInput !== item.quantity) {
            setInputValue(String(item.quantity));
        }
    }, [item.quantity, inputValue]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setInputValue(raw);
        if (raw.trim() === '') {
            setQuantity(0);
            return;
        }
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= 0) {
            setQuantity(parsed);
        }
    };

    const handleBlur = () => {
        const parsed = parseFloat(inputValue);
        if (!Number.isFinite(parsed) || parsed <= 0) {
            setInputValue('1');
            setQuantity(1);
        }
    };

    const displayPrice = Number.isFinite(price) ? price : item.price;
    const formattedPrice = Number.isFinite(displayPrice) ? displayPrice.toFixed(2) : '0.00';

    return (
        <div className='grid grid-cols-2'>
            <div className='flex items-center justify-center'>
                <span className="text-3xl font-bold text-gray-900 mr-1 dark:text-white">${formattedPrice}</span>
                <span className="text-xl font-bold text-gray-900 mr-1 dark:text-white">/Kg</span>
            </div>
            <div className='grid grid-rows-2'>
                <div className='flex items-center justify-center'>
                    <label htmlFor={inputId} className="sr-only">
                        Cantidad en kilogramos
                    </label>
                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={inputValue}
                        id={inputId}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="h-8 w-14 rounded border-gray-200 bg-gray-50 p-0 mr-2 text-center text-xl text-gray-600 [-moz-appearance:_textfield] focus:outline-none [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <span className="text-xl my-2 font-bold text-gray-900 mr-1 dark:text-white">Kgs</span>
                </div>
                <div>
                    <button
                        type="button"
                        onClick={saveItem}
                        className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-md px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                    >
                        Agregar a ticket
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Counter;