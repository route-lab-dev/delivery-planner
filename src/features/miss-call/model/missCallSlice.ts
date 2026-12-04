import { createSlice, nanoid } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { MissCall } from "./types";
import type { Delivery } from "@/entities/delivery";

// одна отметка за час до интервала, во время интервала и час после интервала

// предварительная запись от сервера
// type Call = {
//     id: number; // первичный ключ
//     deliveryUuid: string; // внешний ключ от встречи, может быть несколько звонков
//     courierId: string; // встреча к которой прикреплен курьер, не уверен в этом поле
//     calledAt: string; // время звонка
//     direction: "outgoing" | "incoming"; // исходящий или входящий
//     outcome: "answered" | "no_answer"; // успешный или пропущенный
// };

// нужно определить запись кнопки недозвона

// type ButtonCall = {
//     deliveryUuid: string;
//     courierId: "mok"; // откуда должен приходить id курьера?
//     мы отправляем только два параметра
//     calledAt: string; // сервере сам регистрирует время в формате ISO
//     id: string; // тоже собирает сервер
// }

const initialState: MissCall[] = [];

export const missCallSlice = createSlice({
    name: "missCall",
    initialState,
    reducers: {
        missCallAdded: {
            prepare: (deliveryUuid: Delivery["uuid"]) => ({
                payload: {
                    id: nanoid(),
                    deliveryUuid,
                    courierId: "mok",
                    calledAt: new Date().toISOString(), // тоже на сервере
                } satisfies MissCall,
            }),
            reducer: (state, action: PayloadAction<MissCall>) => {
                state.push(action.payload);
            },
        },
    },
});
export const { missCallAdded } = missCallSlice.actions;
