import { useCallJournal } from "../model/useCallJournal";
import { CallJournalItem } from "./CallJournalItem";

export function CallsJournal() {
    const { rows, isLoading, isFetching, isError, refetch } = useCallJournal();

    return (
        <>
            {isLoading && <p role="status">Загружаем журнал...</p>}

            {isError && (
                <>
                    <p role="alert">Ошибка загрузки</p>
                    <button disabled={isFetching} onClick={refetch}>
                        Повторить загрузку
                    </button>
                </>
            )}

            {isFetching && !isLoading && <p role="status">Обновляем данные…</p>}

            {!isFetching && !isError && rows.length === 0 && <p>{"Недозвонов нет"}</p>}

            <ul>
                {rows.map((row) => (
                    <li key={row.id}>
                        <CallJournalItem row={row} />
                    </li>
                ))}
            </ul>
        </>
    );
}
