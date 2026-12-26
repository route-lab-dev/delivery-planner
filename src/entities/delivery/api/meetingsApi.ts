import { rootService } from "@/shared/api";
import type { Delivery } from "../model/types";

export const meetingsApi = rootService.injectEndpoints({
    endpoints: (builder) => ({
        getMeetings: builder.query<Delivery[], void>({
            query: () => "/meetings",
            providesTags: ["Meeting"],
        }),
    }),
});

export const { useGetMeetingsQuery } = meetingsApi;
