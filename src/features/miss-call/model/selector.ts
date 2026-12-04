import type { RootState } from "@/app/store";
import { createSelector } from "@reduxjs/toolkit";
import type { MissCallTags } from "./types";

export const selectMissCalls = (state: RootState) => state.missCall;

export const selectMissCallsButton = createSelector(selectMissCalls, (items) => {
    const missCalls: Record<string, MissCallTags[]> = {};

    for (const { deliveryUuid, calledAt, id } of items) {
        (missCalls[deliveryUuid] ??= []).push({
            id,
            calledAt,
        });
    }
    return missCalls;
});
