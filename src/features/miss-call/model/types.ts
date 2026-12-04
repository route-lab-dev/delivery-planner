import type { Delivery } from "@/entities/delivery";

export interface MissCall {
    id: string; // первичный ключ
    deliveryUuid: Delivery["uuid"]; // внешний ключ от встречи, может быть несколько звонков
    courierId: string; // встреча к которой прикреплен курьер, не уверен в этом поле
    calledAt: string; // время звонка
}

export interface MissCallTags {
    id: string;
    calledAt: string;
}
