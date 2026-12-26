import { buildJournal, type JournalRow } from "./buildJournal";
import { useGetAllMissCallsQuery } from "@/features/miss-call";
import { useGetMeetingsQuery } from "@/entities/delivery";

type CallJournalHook = {
    rows: JournalRow[];
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    refetch: () => void;
};

export function useCallJournal(): CallJournalHook {
    const {
        data: meetingsData,
        isLoading: isMeetingsLoading,
        isError: meetingsError,
        isFetching: isMeetingsFetching,
        refetch: refetchMeetings,
    } = useGetMeetingsQuery();

    const {
        data: callsData,
        isLoading: isCallsLoading,
        isError: callsError,
        isFetching: isCallsFetching,
        refetch: refetchCalls,
    } = useGetAllMissCallsQuery();

    return {
        rows: buildJournal(callsData ?? [], meetingsData ?? []),
        isLoading: isCallsLoading || isMeetingsLoading,
        isFetching: isCallsFetching || isMeetingsFetching,
        isError: callsError || meetingsError,
        refetch: () => {
            refetchCalls();
            refetchMeetings();
        },
    };
}
