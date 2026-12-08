import { useEffect, useId, useState, type FormEvent } from 'react';
import { useStore } from '@nanostores/react';
import {
    OutterItems,
    clearTicket,
    getDefinedValues,
    ticketItems,
} from '../ticketStore';
import { sendOrder } from '../services/order';
import AddressForm from './AddressForm';
import {
    type IDQuantityList,
    type NewOrder,
    type OutterItem,
    type User,
} from '../types/api';
import type { Address } from '../types/locations';
import { userInfo } from '../userInfoStore';
import type { OrderResponse } from '../types/orders';

const INITIAL_ORDER_RESPONSE: OrderResponse = {
    success: false,
    id: null,
    discount: null,
};

const EMPTY_ERRORS = {
    phone: '',
    name: '',
    email: '',
    items: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SendTicketForm() {
    const baseId = useId();
    const initialUser = userInfo.get();

    const [orderId, setOrderId] = useState<OrderResponse>(INITIAL_ORDER_RESPONSE);
    const [address, setAddress] = useState<Address>(initialUser.address);
    const [phone, setPhone] = useState(initialUser.phone);
    const [name, setName] = useState(initialUser.name);
    const [email, setEmail] = useState(initialUser.email);
    const [couppon, setCouppon] = useState('');
    const [orderSent, setOrderSent] = useState(false);
    const [sendingOrder, setSendingOrder] = useState(false);
    const [errorWhileSendingTicket, setErrorWhileSendingTicket] = useState(false);
    const [error, setError] = useState(EMPTY_ERRORS);

    const $ticketItems = useStore(ticketItems);
    const $outterItems = useStore(OutterItems);

    const itemsList = getDefinedValues($ticketItems);
    const outterItemsList = getDefinedValues($outterItems);

    useEffect(() => {
        userInfo.set({
            name,
            email,
            address,
            phone,
        });
    }, [phone, name, email, address]);

    const validateForm = () => {
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const phoneDigits = phone.replace(/\D/g, '');

        const nextErrors = {
            name:
                trimmedName.length < 3
                    ? 'El nombre debe tener al menos 3 caracteres'
                    : '',
            phone:
                phoneDigits.length < 10
                    ? 'El número de teléfono debe tener al menos 10 dígitos'
                    : '',
            email: !EMAIL_REGEX.test(trimmedEmail)
                ? 'Ingresa un correo electrónico válido'
                : '',
            items:
                itemsList.length === 0 && outterItemsList.length === 0
                    ? 'No hay productos en el ticket'
                    : '',
        };

        setError(nextErrors);
        return (
            !nextErrors.name &&
            !nextErrors.phone &&
            !nextErrors.email &&
            !nextErrors.items
        );
    };

    const sendTicket = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (sendingOrder) {
            return;
        }
        if (!validateForm()) {
            return;
        }

        setError(EMPTY_ERRORS);
        setErrorWhileSendingTicket(false);
        setSendingOrder(true);

        const trimmedName = name.trim();
        const trimmedPhone = phone.trim();
        const trimmedEmail = email.trim();
        const trimmedCoupon = couppon.trim();

        const ticket: IDQuantityList[] = itemsList.map((ticketItem) => ({
            id: ticketItem.id,
            quantity: ticketItem.quantity,
        }));

        const outterItems: OutterItem[] = outterItemsList.map((outterItem) => ({
            name: outterItem.name,
            quantityDescription: outterItem.quantityDescription,
            description: outterItem.description,
        }));

        const user: User = {
            phone: trimmedPhone,
            name: trimmedName,
            email: trimmedEmail,
        };

        const data: NewOrder = {
            items: ticket,
            outterItems,
            phone: trimmedPhone,
            name: trimmedName,
            email: trimmedEmail,
            user,
            couppon: trimmedCoupon || null,
            address,
        };

        try {
            const response = await sendOrder(data);
            if (response.success) {
                setOrderId(response);
                setOrderSent(true);
                clearTicket();
            }
            setErrorWhileSendingTicket(!response.success);
        } catch {
            setErrorWhileSendingTicket(true);
        } finally {
            setSendingOrder(false);
        }
    };

    const inputClass =
        "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500";

    return (
        <div className='relative overflow-x-auto shadow-md sm:rounded-lg mb-8'>
            {errorWhileSendingTicket && (
                <div
                    className="text-center p-4 mb-4 text-sm text-red-500 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400"
                    role="alert"
                >
                    <span className="font-medium">Hubo un problema</span> Por el momento no podemos enviar tu pedido, contáctate con nosotros a través de Whatsapp o email.
                </div>
            )}
            {error.items && (
                <div
                    className="text-center p-4 mb-4 text-sm text-red-500 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400"
                    role="alert"
                >
                    {error.items}
                </div>
            )}
            {orderSent ? (
                <div className="flex flex-col items-center justify-center text-green-500 font-medium my-24">
                    <div className="w-full container mx-auto my-8 p-8 rounded shadow-lg">
                        <div className='flex items-center justify-center sm:my-10'>
                            <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-tabler icon-tabler-circle-check" width="40" height="40" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
                                <path d="M9 12l2 2l4 -4" />
                            </svg>
                            <p className="ml-2">Pedido enviado</p>
                        </div>

                        <div className="flex items-center mb-8">
                            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-green-500 text-white rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-tabler icon-tabler-check" width="24" height="24" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12l5 5l10 -10" /></svg>
                            </div>
                            <div className="ml-4">
                                <h2 className="text-gray-900 text-lg font-semibold dark:text-white">
                                    Ya recibimos tu pedido
                                </h2>
                            </div>
                        </div>
                        <div className="flex items-center mb-8">
                            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-green-500 text-white rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-tabler icon-tabler-check" width="24" height="24" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12l5 5l10 -10" /></svg>
                            </div>
                            <div className="ml-4">
                                <h2 className="text-gray-900 text-lg font-semibold dark:text-white">
                                    Ya tratamos de contactarte vía Whatsapp o SMS.
                                </h2>
                            </div>
                        </div>
                        <div className="flex items-center mb-8">
                            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-green-500 text-white rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon icon-tabler icons-tabler-outline icon-tabler-receipt-2"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2" /><path d="M14 8h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5m2 0v1.5m0 -9v1.5" /></svg>
                            </div>
                            <div className="ml-4">
                                <h2 className="text-gray-900 text-lg font-semibold dark:text-white">
                                    Este es tu número de pedido: <span className="font-bold">{orderId.id}</span>
                                </h2>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <form onSubmit={sendTicket} noValidate>
                    <div className="max-w-sm mx-auto">
                        <div className="mb-5">
                            {error.name && (
                                <p role="alert" className="text-red-500 text-xs italic mb-2">
                                    {error.name}
                                </p>
                            )}
                            <label htmlFor={`${baseId}-name`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                Tu nombre / Empresa
                            </label>
                            <input
                                type="text"
                                id={`${baseId}-name`}
                                className={inputClass}
                                name="name"
                                onChange={(e) => setName(e.target.value)}
                                value={name}
                                minLength={3}
                                placeholder='Restaurantes Estrella'
                                required
                            />
                        </div>
                        <div className="mb-5">
                            {error.phone && (
                                <p role="alert" className="text-red-500 text-xs italic mb-2">
                                    {error.phone}
                                </p>
                            )}
                            <label htmlFor={`${baseId}-tel`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                Tu Whatsapp
                            </label>
                            <input
                                type="tel"
                                id={`${baseId}-tel`}
                                className={inputClass}
                                placeholder="55 4647 6943"
                                name="tel"
                                value={phone}
                                minLength={10}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-5">
                            {error.email && (
                                <p role="alert" className="text-red-500 text-xs italic mb-2">
                                    {error.email}
                                </p>
                            )}
                            <label htmlFor={`${baseId}-email`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                Email
                            </label>
                            <input
                                type="email"
                                id={`${baseId}-email`}
                                className={inputClass}
                                placeholder="ejemplo@gmail.com"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-8">
                            <label htmlFor={`${baseId}-coupon`} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                Cupón
                            </label>
                            <input
                                type="text"
                                id={`${baseId}-coupon`}
                                className={inputClass}
                                name="coupon"
                                value={couppon}
                                onChange={(e) => setCouppon(e.target.value)}
                            />
                        </div>
                        <AddressForm address={address} setAddress={setAddress} />
                        <button
                            type="submit"
                            disabled={sendingOrder}
                            className="text-white bg-blue-700 mb-12 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                        >
                            {sendingOrder ? 'Enviando...' : 'Enviar pedido'}
                        </button>
                        {sendingOrder && (
                            <div className="text-center">
                                <div role="status">
                                    <svg aria-hidden="true" className="inline w-8 h-8 text-gray-200 animate-spin dark:text-white fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                    </svg>
                                    <span className="sr-only text-gray-900 dark:text-white">Enviando...</span>
                                </div>
                            </div>
                        )}
                    </div>
                </form>
            )}
        </div>
    );
}
