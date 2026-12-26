import { useState } from "react";
import { DndContext, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent, UniqueIdentifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import styles from "./DeliveryList.module.css";
import { DeliveryAction } from "../DeliveryAction/DeliveryAction";
import { CourierNote } from "@/features/courier-note";
import { DndSortable, DndDragOverlay } from "@/shared/ui";
import {
    useGetMeetingsQuery,
    type Delivery,
    DeliveryCardShort,
    getLocalUuids,
    orderDeliveries,
    setLocalUuids,
    DeliveryCardFull,
    mergeVisibleOrder,
    pinUrgentDeliveries,
    saveDeliveryPosition,
} from "@/entities/delivery";
import { useAppSelector } from "@/app/hooks";
import { selectMissCallsByDelivery, useGetAllMissCallsQuery } from "@/features/miss-call";

export function DeliveryList() {
    const {
        data: meetings = [],
        isLoading: isMeetingsLoading,
        isFetching: isMeetingsFetching,
        error: meetingsError,
        refetch: refetchMeetings,
    } = useGetMeetingsQuery();
    const [orderedUuids, setOrderedUuids] = useState(getLocalUuids);
    const deliveries = orderDeliveries(meetings, orderedUuids);
    const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null); // UniqueIdentifier = string | number
    const [hideCompleted, setHideCompleted] = useState(false);
    const [toggleCard, setToggleCard] = useState<Delivery["uuid"] | null>(null); // переключаетель с длинного на корodкий каждого кард
    // Пока «сервер» не ответил — перетаскивать нельзя: иначе откат упавшего запроса сотрёт следующее перетаскивание
    const [isSaving, setIsSaving] = useState(false);
    const { isFetching, error, refetch } = useGetAllMissCallsQuery();
    const missCallsByDelivery = useAppSelector(selectMissCallsByDelivery);
    const visibleDeliveries = hideCompleted
        ? deliveries.filter((del) => del.status === "active")
        : deliveries;

    const visibleUuids = visibleDeliveries.map(({ uuid }) => uuid); // items = ровно те, что нарисованы
    const draggingDelivery: Delivery | undefined = deliveries.find(({ uuid }) => uuid === activeId);

    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 150, tolerance: 8 },
        }),
    );

    const onDragStart = ({ active }: DragStartEvent): void => {
        setActiveId(active.id);
    };

    const onDragCancel = (): void => {
        // Esc во время перетаскивания
        setActiveId(null);
    };

    const onDragEnd = async ({ active, over }: DragEndEvent): Promise<void> => {
        setActiveId(null); // первой строкой — копия пропадает при ЛЮБОМ выходе ниже

        if (!over) return; // отпустили мимо списка

        // Индексы — по ВИДИМОМУ списку: тащили и отпускали именно в нём
        const oldIndex = visibleDeliveries.findIndex((del) => del.uuid === active.id);
        const newIndex = visibleDeliveries.findIndex((del) => del.uuid === over.id);

        if (oldIndex === -1 || newIndex === -1) return; // не нашли карточку
        if (oldIndex === newIndex) return; // отпустили на то же место

        const movedVisible = arrayMove(visibleDeliveries, oldIndex, newIndex); // новый порядок того, что на экране
        const pinnedVisible = pinUrgentDeliveries(movedVisible); // срочные наверх — ДО слияния, иначе сдвинутся скрытые
        const uuids = mergeVisibleOrder(deliveries, pinnedVisible).map((del) => del.uuid);
        setOrderedUuids(uuids);

        setIsSaving(true);
        try {
            await saveDeliveryPosition(uuids);
            setLocalUuids(uuids); // на устройство — только то, что принял сервер
        } catch (e) {
            setOrderedUuids(orderedUuids); // откат экрана: сервер порядок не принял
            alert(`При отправке запроса произошла ошибка: ${e}`);
        } finally {
            setIsSaving(false); // и при успехе, и при ошибке
        }
    };

    function getErrorMessage(error: unknown, fallback: string): string {
        if (typeof error === "object" && error !== null && "data" in error) {
            const { data } = error;

            if (typeof data === "object" && data !== null && "message" in data) {
                if (typeof data.message === "string") return data.message;
            }
        }
        return fallback;
    }

    return (
        <>
            <label>
                <input
                    type="checkbox"
                    checked={hideCompleted}
                    onChange={(e) => setHideCompleted(e.target.checked)}
                />
                Скрыть завершённые
            </label>

            {isMeetingsLoading && <p role="status">Загружаем встречи…</p>}

            {meetingsError && (
                <>
                    <p role="alert">{getErrorMessage(meetingsError, "Ошибка загрузки встреч")}</p>
                    <button disabled={isMeetingsFetching} onClick={() => refetchMeetings()}>
                        Повторить загрузку встреч
                    </button>
                </>
            )}

            {!isMeetingsFetching && !meetingsError && visibleDeliveries.length === 0 && (
                <p className={styles.emptyList}>
                    {hideCompleted ? "Нет активных доставок" : "Нет доставок"}
                </p>
            )}

            {error && (
                <>
                    <p>{getErrorMessage(error, "Ошибка загрузки недозвонов")}</p>

                    <button disabled={isFetching} onClick={() => refetch()}>
                        Повторить
                    </button>
                </>
            )}

            <DndContext
                sensors={sensors}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDragCancel={onDragCancel}
            >
                <SortableContext items={visibleUuids} strategy={verticalListSortingStrategy}>
                    <ul className={styles.list}>
                        {visibleDeliveries.map((delivery) => (
                            <DndSortable key={delivery.uuid} id={delivery.uuid} disabled={isSaving}>
                                <div
                                    onClick={() => {
                                        setToggleCard((prev) =>
                                            prev === delivery.uuid ? null : delivery.uuid,
                                        );
                                    }}
                                >
                                    {toggleCard === delivery.uuid ? (
                                        <DeliveryCardFull
                                            delivery={delivery}
                                            missCalls={missCallsByDelivery.get(delivery.uuid) ?? []}
                                            actions={
                                                <>
                                                    <DeliveryAction delivery={delivery} />
                                                    <CourierNote />
                                                </>
                                            }
                                        />
                                    ) : (
                                        <DeliveryCardShort
                                            delivery={delivery}
                                            hasMissCall={missCallsByDelivery.has(delivery.uuid)}
                                            actions={<DeliveryAction delivery={delivery} />}
                                        />
                                    )}
                                </div>
                            </DndSortable>
                        ))}
                    </ul>
                </SortableContext>

                {/* Оверлей — ВНУТРИ DndContext, иначе он не знает, что тащат */}

                <DndDragOverlay>
                    {draggingDelivery && (
                        <DeliveryCardShort
                            delivery={draggingDelivery}
                            hasMissCall={missCallsByDelivery.has(draggingDelivery.uuid)}
                            actions={<DeliveryAction delivery={draggingDelivery} />}
                        />
                    )}
                </DndDragOverlay>

                {/* {draggingDelivery && <DeliveryCardShort delivery={draggingDelivery} />} */}
            </DndContext>
        </>
    );
}

// DeliveryList            ← СОСТОЯНИЕ: порядок UUID + activeId + галочка; видимый список — вычисляется
// └─ DndContext           ← onDragStart / onDragEnd / onDragCancel
//    ├─ SortableContext   ← items = uuid ВИДИМЫХ, strategy = вертикальный список
//    │  └─ ul
//    │     └─ DndSortable × N   ← useSortable: ref, style (opacity 0.3 у тащимой), контекст для ⠿
//    │        └─ DeliveryCardShort
//    └─ DndDragOverlay    ← DOM в body (портал), в дереве React — внутри DndContext
//       └─ DeliveryCardShort (копия той, что тащат)
