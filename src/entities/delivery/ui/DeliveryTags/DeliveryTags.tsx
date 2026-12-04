import { Tag } from "@/shared/ui";
import styles from "./DeliveryTags.module.css";
import type { MissCallTags } from "@/features/miss-call/model/types";

type Props = {
    urgency?: boolean;
    missCalls?: MissCallTags[]; // ISO
};

export function DeliveryTags({ urgency, missCalls }: Props) {
    return (
        <div className={styles.row}>
            {urgency && <Tag text="Срочная" tone="red" />}
            {missCalls?.length === 1 && <Tag text="Недозвон" tone="blue" />}
            {/* {missCals || missCalls?.length > 1 && <Tag text="Недозвон" tone="blue" />} */}
        </div>
    );
}
