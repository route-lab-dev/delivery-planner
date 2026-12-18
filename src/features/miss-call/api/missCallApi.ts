import type { MissCall } from "../model/types";
import type { Delivery } from "@/entities/delivery";
import { rootService } from "@/shared/api";

export const missCallApi = rootService.injectEndpoints({
    endpoints: (builder) => ({
        getMissCalls: builder.query<MissCall[], Delivery["uuid"]>({
            query: (deliveryUuid) => `/miss-calls/${deliveryUuid}`,
        }),
        missCallButton: builder.mutation<void, Delivery["uuid"]>({
            query: (deliveryUuid) => ({
                url: "/miss-calls",
                method: "POST",
                body: { deliveryUuid },
            }),

            async onQueryStarted(deliveryUuid, { dispatch, queryFulfilled }): Promise<void> {
                try {
                    await queryFulfilled;
                } catch {
                    return;
                }

                // Дожидаемся чтения, начатого до записи, чтобы запустить новый GET.
                await dispatch(missCallApi.util.getRunningQueryThunk("getMissCalls", deliveryUuid));

                await dispatch(
                    missCallApi.endpoints.getMissCalls.initiate(deliveryUuid, {
                        forceRefetch: true, // даже если в кеше есть данные, перезапрашиваем
                        subscribe: false, // не подписываемся на обновления, чтобы не держать лишние подписки
                    }),
                );
            },
        }),
    }),
});

export const { useGetMissCallsQuery, useMissCallButtonMutation } = missCallApi;
