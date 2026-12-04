import type { ReactNode } from "react";
import type { Delivery } from "../../model/types";
import styles from "./DeliveryCardFull.module.css";
import { titleSwitch } from "../../model/titleSwitch";
import { DeliveryTags } from "../DeliveryTags/DeliveryTags";
import { Clock, Navigation } from "lucide-react";
import { ActionButton } from "@/shared/ui";

type MissCall = {
    id: string;
    calledAt: string;
};

type Props = {
    delivery: Delivery;
    actions: ReactNode;
    missCallsTags?: MissCall[];
};

export function DeliveryCardFull({ delivery, actions, missCallsTags }: Props) {
    const fullName = titleSwitch(delivery);
    const missCallCount = missCallsTags?.length ?? 0;

    return (
        <article className={styles.card}>
            <header>
                <DeliveryTags urgency={delivery.urgency} missCalls={missCallsTags} />
            </header>

            <h2 className={styles.name}>{fullName}</h2>

            <div className={styles.meta}>
                <div className={styles.cardRow}>
                    <Clock className={styles.icon} aria-hidden="true" />
                    <span className={styles.time}>
                        {delivery.slotFrom}–{delivery.slotTo}
                    </span>
                </div>

                <div className={styles.cardRow}>
                    <Navigation className={styles.icon} aria-hidden="true" />
                    <div>
                        <span className={styles.address}>{delivery.address}</span>
                        <span className={styles.metro}>метро {delivery.metro}</span>
                    </div>
                </div>
            </div>

            <div className={styles.actions}>{actions}</div>

            <div>
                <h3 className={styles.calls}>Вызовы</h3>
                {missCallCount > 0 && (
                    <p className={styles.missCall}>Недозвонов: {missCallCount}</p>
                )}
            </div>

            <ActionButton variant="block">Согласовал встречу</ActionButton>
            <ActionButton variant="block">Перенести встречу</ActionButton>
            <ActionButton variant="block">Отменить встречу</ActionButton>
        </article>
    );
}
