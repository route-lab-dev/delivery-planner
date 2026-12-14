import type { RootState } from "@/app/store";
import type { Delivery } from "@/entities/delivery";
import { createSelector } from "@reduxjs/toolkit";

export const selectMissCalls = (state: RootState) => state.missCall.items;

export const selectMissCallsByDelivery = createSelector(selectMissCalls, (items) => {
    const readCall = new Map<Delivery["uuid"], { id: string; calledAt: string }[]>();

    items.forEach((item) => {
        const calls = readCall.get(item.deliveryUuid) ?? [];
        calls.push({ id: item.id, calledAt: item.calledAt });
        readCall.set(item.deliveryUuid, calls);
    });
    return readCall;
});
const selectMissCall = (_state: RootState, uuid: Delivery["uuid"]) => uuid;

export const selectMissCallUuid = createSelector(
    [selectMissCallsByDelivery, selectMissCall],
    (calls, uuid) => {
        return calls.get(uuid) ?? [];
    },
);
