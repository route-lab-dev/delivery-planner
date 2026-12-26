import type { Delivery } from "./types";

export const titleSwitch = (delivery: Delivery) => {
    if (delivery.lastName && delivery.firstName && delivery.middleName) {
        return `${delivery.lastName} ${delivery.firstName} ${delivery.middleName}`;
    }

    if (delivery.lastName && delivery.firstName) {
        return `${delivery.lastName} ${delivery.firstName}`;
    }

    const name = delivery.lastName || delivery.firstName;
    if (name) {
        return name;
    }

    if (delivery.phone?.length === 12) {
        return `+7(9**)***-${delivery.phone.slice(-4, -2)}-${delivery.phone.slice(-2)}`;
    }

    return "Клиент не указан";
};
