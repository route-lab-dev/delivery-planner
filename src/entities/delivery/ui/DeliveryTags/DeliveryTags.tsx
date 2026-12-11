import { Tag } from "@/shared/ui";
import styles from "./DeliveryTags.module.css";

export type MissCallTag = { id: string; calledAt: string };

type Props = { urgency?: boolean; hasMissCall?: boolean; missCalls?: readonly MissCallTag[] };

const timeFormat = new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
});

export function DeliveryTags({ urgency, hasMissCall, missCalls }: Props) {
    return (
        <div className={styles.row}>
            {urgency && <Tag text="Срочная" tone="red" />}
            {hasMissCall && <Tag text="Недозвон" tone="blue" />}
            {missCalls?.map(({ id, calledAt }) => (
                <Tag
                    key={id}
                    text={`Недозвон ${timeFormat.format(new Date(calledAt))}`}
                    tone="blue"
                />
            ))}
        </div>
    );
}
