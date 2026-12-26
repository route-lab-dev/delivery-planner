import type { Delivery } from "@/entities/delivery";
import { ActionButton } from "@/shared/ui";
import { useMissCallButtonMutation } from "../api/missCallApi";

type Props = { deliveryUuid: Delivery["uuid"] };

export function DeliveryMissCall({ deliveryUuid }: Props) {
    const [callButtonMutation, { isLoading, error }] = useMissCallButtonMutation({
        fixedCacheKey: `missCall-${deliveryUuid}`,
    });

    function getErrorMessage(error: unknown): string {
        if (typeof error === "object" && error !== null && "data" in error) {
            const { data } = error;

            // data пришло извне. Проверяем, доступно ли поле message.
            if (typeof data === "object" && data !== null && "message" in data) {
                // Поле может содержать произвольное значение. Для UI берём строку.
                if (typeof data.message === "string") return data.message;
            }
        }

        return "Не удалось отметить недозвон";
    }

    const handleMissCall = () => {
        callButtonMutation(deliveryUuid);
    };

    return (
        <>
            <ActionButton variant="outline" disabled={isLoading} onClick={() => handleMissCall()}>
                Недозвон
            </ActionButton>

            {error && <p>{getErrorMessage(error)}</p>}
        </>
    );
}
