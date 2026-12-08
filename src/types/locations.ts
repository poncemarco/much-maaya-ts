import type React from "react";

export interface Location {
    id:            number;
    postalCode:    string;
    state:         string;
    county:        string;
    neighborhoods: Neighborhood[];
}

export interface Neighborhood {
    name: string;
}

export interface Address {
    street:       string;
    city:         string;
    state:        string;
    county:       string;
    neighborhood: string;
    complement:   string;
    postalCode:   string;
}

export interface AddressFormProps {
    address: Address;
    setAddress: React.Dispatch<React.SetStateAction<Address>>;
}
