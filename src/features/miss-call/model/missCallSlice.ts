import { createSlice } from "@reduxjs/toolkit";
import type { MissCall } from "./types";
import { missCallApi } from "../api/missCallApi";

type MissCallState = { items: MissCall[] };

const initialState: MissCallState = { items: [] };

export const missCallSlice = createSlice({
    name: "missCall",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addMatcher(
            missCallApi.endpoints.getMissCalls.matchFulfilled,
            (state, { payload, meta }) => {
                const uuid = meta.arg.originalArgs;
                const oldCalls = state.items.filter((call) => call.deliveryUuid !== uuid);
                state.items = [...oldCalls, ...payload];
            },
        );
    },
});
