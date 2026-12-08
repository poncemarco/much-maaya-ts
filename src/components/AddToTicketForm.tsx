import type { FormEvent } from "react";
import { addTicketItem, type TicketItemdisplayInfo } from "../ticketStore";

type Props = {
    item: TicketItemdisplayInfo;
};

export default function AddToTicketForm({ item }: Props) {
    function addToTicket(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        addTicketItem(item);
    }

    return (
        <form onSubmit={addToTicket}>
            <button
                type="submit"
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >
                Agregar a ticket
            </button>
        </form>
    );
}