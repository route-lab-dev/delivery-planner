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
            missCallApi.endpoints.getAllMissCalls.matchFulfilled,
            (state, { payload }) => {
                state.items = [...payload];
            },
        );
    },
});
