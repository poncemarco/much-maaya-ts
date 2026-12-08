import { atom } from 'nanostores';
import type { Address } from './types/locations';

export interface UserInfo {
    name: string;
    email: string;
    address: Address;
    phone: string;
}

export const userInfo = atom<UserInfo>({
    name: "",
    email: "",
    address: {
        street: "",
        city: "",
        state: "",
        county: "",
        neighborhood: "",
        complement: "",
        postalCode: "",
    },
    phone: "",
});


