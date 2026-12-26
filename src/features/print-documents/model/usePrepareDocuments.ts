import { useGetMeetingsQuery } from "@/entities/delivery";
import { useEffect, useRef } from "react";
import { PREPARE_BATCH_KEY, usePrepareDocumentsMutation } from "../api/documentsApi";

export function usePrepareDocuments() {
    const sentRef = useRef(new Set<string>());
    const { data: meetings } = useGetMeetingsQuery();

    const [prepareDocuments] = usePrepareDocumentsMutation({
        fixedCacheKey: PREPARE_BATCH_KEY,
    });

    useEffect(() => {
        // дождаться загрузки встреч
        if (!meetings) return;

        // подготовить документы, которых ещё нет в очереди на печать
        const ids = meetings
            .map((meet) => meet.documentId)
            .filter((id): id is string => id !== undefined && !sentRef.current.has(id));

        if (ids.length > 0) {
            ids.forEach((id) => sentRef.current.add(id));
            prepareDocuments(ids);
        }
    }, [meetings, prepareDocuments]);
}
