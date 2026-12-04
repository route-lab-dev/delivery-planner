import styles from "./Tag.module.css";

type Props = {
    text?: string;
    tone: "red" | "gray" | "blue";
    time?: string;
};

export function Tag({ text, tone, time }: Props) {
    return (
        <span className={`${styles.tag} ${styles[tone]}`}>
            {text && text}
            {time && `Недозвон ${time}`}
        </span>
    );
}
