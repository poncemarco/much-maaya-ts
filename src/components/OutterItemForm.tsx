import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { addOutterItem } from '../ticketStore';

const EMPTY_OUTTER_ITEM = {
    name: '',
    description: '',
    quantityDescription: '',
};

export default function OutterItemForm() {
    const baseId = useId();
    const [showForm, setShowForm] = useState(false);
    const [outterItem, setOutterItem] = useState(EMPTY_OUTTER_ITEM);
    const [nameError, setNameError] = useState('');

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setOutterItem((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (name === 'name' && nameError) {
            setNameError('');
        }
    };

    const saveItem = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!outterItem.name.trim()) {
            setNameError('El nombre del producto es obligatorio');
            return;
        }
        addOutterItem(outterItem);
        setOutterItem(EMPTY_OUTTER_ITEM);
        setNameError('');
        setShowForm(false);
    };

    return (
        <>
            <div>
                <button
                    type="button"
                    onClick={() => {
                        setShowForm((prev) => !prev);
                        setNameError('');
                    }}
                    className='text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 font-medium rounded-full text-sm px-5 py-2.5 text-center me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800'
                >
                    Agregar Producto Fuera del Catálogo
                </button>
            </div>
            {showForm ? (
                <form onSubmit={saveItem} noValidate className="max-w-sm mx-auto">
                    <div>
                        <label
                            htmlFor={`${baseId}-name`}
                            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                        >
                            Nombre del producto
                        </label>
                        {nameError && (
                            <p role="alert" className="text-red-500 text-xs italic mb-1">
                                {nameError}
                            </p>
                        )}
                        <input
                            id={`${baseId}-name`}
                            type="text"
                            className="block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 sm:text-xs focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                            name='name'
                            value={outterItem.name}
                            placeholder='Ej. Chocolate Abuelita en Caja de 10 piezas'
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor={`${baseId}-quantity`}
                            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                        >
                            Cantidad
                        </label>
                        <input
                            type="text"
                            name="quantityDescription"
                            id={`${baseId}-quantity`}
                            value={outterItem.quantityDescription}
                            onChange={handleInputChange}
                            placeholder='Ej. 5 cajas de 10 piezas'
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor={`${baseId}-description`}
                            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                        >
                            Descripción
                        </label>
                        <input
                            type="text"
                            id={`${baseId}-description`}
                            name='description'
                            value={outterItem.description}
                            className="block w-full p-4 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 sm:text-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                            onChange={handleInputChange}
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800'
                        >
                            Agregar a ticket
                        </button>
                    </div>
                </form>
            ) : null}
        </>
    );
}

