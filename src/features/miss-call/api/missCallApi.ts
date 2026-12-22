import type { MissCall } from "../model/types";
import type { Delivery } from "@/entities/delivery";
import { rootService } from "@/shared/api";

export const missCallApi = rootService.injectEndpoints({
    endpoints: (builder) => ({
        getAllMissCalls: builder.query<MissCall[], void>({
            query: () => "/miss-calls",
            providesTags: ["MissCall"],
        }),
        missCallButton: builder.mutation<void, Delivery["uuid"]>({
            query: (deliveryUuid) => ({
                url: "/miss-calls",
                method: "POST",
                body: { deliveryUuid },
            }),
            invalidatesTags: (_result, error) => (error ? [] : ["MissCall"]),
        }),
    }),
});

export const { useGetAllMissCallsQuery, useMissCallButtonMutation } = missCallApi;
