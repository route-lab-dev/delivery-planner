import { Tag } from "@/shared/ui";
import styles from "./DeliveryTags.module.css";
import type { MissCallTags } from "@/features/miss-call/model/types";

type Props = {
    urgency: boolean;
    missCalls?: MissCallTags[]; // ISO
};

export function DeliveryTags({ urgency, missCalls }: Props) {
    // Только время "13:29"
    const date = (isoDate: string) => {
        return new Date(isoDate).toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className={styles.row}>
            {urgency && <Tag text="Срочная" tone="red" />}
            {missCalls?.map((call) => (
                <Tag key={call.id} tone="blue" time={date(call.calledAt)} />
            ))}
        </div>
    );
}
