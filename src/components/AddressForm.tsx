import { useEffect, useId, useState, type ChangeEvent } from 'react';
import { fetchLocation } from '../services/locations';
import { type AddressFormProps } from '../types/locations';

const LocationPinIcon = () => (
    <span className="inline-flex items-center px-3 text-sm text-gray-900 bg-gray-200 border border-e-0 border-gray-300 rounded-s-md dark:bg-gray-600 dark:text-gray-900 dark:border-gray-600">
        <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.8 13.938h-.011a7 7 0 1 0-11.464.144h-.016l.14.171c.1.127.2.251.3.371L12 21l5.13-6.248c.194-.209.374-.429.54-.659l.13-.155Z" />
        </svg>
    </span>
);

const AddressForm = ({ address, setAddress }: AddressFormProps) => {
    const baseId = useId();
    const [postalCode, setPostalCode] = useState(address.postalCode || '');
    const [errorNotification, setErrorNotification] = useState('');
    const [neighborhoods, setNeighborhoods] = useState<string[]>([]);

    function handlePostalCodeChange(event: ChangeEvent<HTMLInputElement>) {
        setPostalCode(event.target.value);
    }

    function handleNeighborhoodChange(event: ChangeEvent<HTMLSelectElement>) {
        const value = event.target.value;
        setAddress((prev) => ({ ...prev, neighborhood: value }));
    }

    useEffect(() => {
        const trimmed = postalCode.trim();
        if (trimmed.length < 5) {
            setErrorNotification('');
            return;
        }
        if (!/^\d{5}$/.test(trimmed)) {
            setErrorNotification('El código postal debe tener 5 dígitos');
            return;
        }

        const controller = new AbortController();

        const fetchAddress = async () => {
            try {
                const response = await fetchLocation(trimmed, controller.signal);
                const neighborhoodNames = response.neighborhoods.map((neighborhood) => neighborhood.name);
                setAddress((prev) => ({
                    ...prev,
                    state: response.state,
                    county: response.county,
                    neighborhood: neighborhoodNames.includes(prev.neighborhood)
                        ? prev.neighborhood
                        : (neighborhoodNames[0] ?? ''),
                    postalCode: trimmed,
                }));
                setNeighborhoods(neighborhoodNames);
                setErrorNotification('');
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return;
                }
                setErrorNotification('Error al obtener la dirección');
            }
        };

        fetchAddress();

        return () => {
            controller.abort();
        };
    }, [postalCode, setAddress]);

    const inputClass =
        "rounded-none rounded-e-lg bg-gray-50 border border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500 block flex-1 min-w-0 w-full text-sm p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500";

    return (
        <>
            <div className="max-w-sm mx-auto mb-8">
                <label htmlFor={`${baseId}-postal-code`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                    Código Postal
                </label>
                {errorNotification && (
                    <p role="alert" className="text-red-500 text-xs italic mb-2">
                        {errorNotification}
                    </p>
                )}
                <div className="flex">
                    <LocationPinIcon />
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        id={`${baseId}-postal-code`}
                        className={inputClass}
                        placeholder="03430"
                        value={postalCode}
                        onChange={handlePostalCodeChange}
                    />
                </div>
            </div>
            {address.county && (
                <div className="max-w-sm mx-auto mb-8">
                    <label htmlFor={`${baseId}-county`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                        Alcaldía/Municipio
                    </label>
                    <div className="flex">
                        <LocationPinIcon />
                        <input
                            type="text"
                            id={`${baseId}-county`}
                            className={inputClass}
                            value={address.county}
                            onChange={(e) => setAddress((prev) => ({ ...prev, county: e.target.value }))}
                        />
                    </div>
                </div>
            )}
            {neighborhoods.length > 0 && (
                <div className="max-w-sm mx-auto mb-8">
                    <label htmlFor={`${baseId}-neighborhood`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                        Selecciona tu colonia
                    </label>
                    <select
                        id={`${baseId}-neighborhood`}
                        value={address.neighborhood}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                        onChange={handleNeighborhoodChange}
                    >
                        {neighborhoods.map((neighborhood) => (
                            <option key={neighborhood} value={neighborhood}>
                                {neighborhood}
                            </option>
                        ))}
                    </select>
                </div>
            )}
            {address.state && (
                <div className="max-w-sm mx-auto mb-8">
                    <label htmlFor={`${baseId}-street`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                        Calle y número
                    </label>
                    <div className="flex">
                        <LocationPinIcon />
                        <input
                            type="text"
                            id={`${baseId}-street`}
                            placeholder='Calle Benito Juárez #1234'
                            value={address.street}
                            className={inputClass}
                            onChange={(e) => setAddress((prev) => ({ ...prev, street: e.target.value }))}
                        />
                    </div>
                </div>
            )}
            {address.state && (
                <div className="max-w-sm mx-auto mb-8">
                    <label htmlFor={`${baseId}-complement`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                        Seña particular
                    </label>
                    <div className="flex">
                        <LocationPinIcon />
                        <input
                            type="text"
                            id={`${baseId}-complement`}
                            placeholder='Entre calles, color de fachada, piso...'
                            value={address.complement}
                            className={inputClass}
                            onChange={(e) => setAddress((prev) => ({ ...prev, complement: e.target.value }))}
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default AddressForm;


