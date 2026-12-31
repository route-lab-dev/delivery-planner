import { S3ServiceException } from "@aws-sdk/client-s3";
import { DatabaseError } from "pg";

export interface DocumentError {
    code: string;
    message: string;
}

// Сообщения драйверов могут содержать данные клиента или параметры подключения.
export function normalizeError(error: unknown): DocumentError {
    if (error instanceof DatabaseError) {
        const code = error.code ?? "DATABASE_ERROR";
        if (code === "22P02") {
            return { code, message: "Некорректный формат UUID" };
        }
        if (code === "23514" && error.constraint === "chk_documents_attempts") {
            return { code, message: "Превышено допустимое число попыток" };
        }
        return { code, message: "Ошибка PostgreSQL при подготовке документа" };
    }

    if (error instanceof S3ServiceException) {
        const code = error.name;
        if (code === "AccessDenied") {
            return { code, message: "Нет доступа к хранилищу S3" };
        }
        if (code === "NoSuchBucket") {
            return { code, message: "Бакет S3 не найден" };
        }
        return { code, message: "Ошибка S3 при загрузке документа" };
    }

    if (error instanceof Error) {
        const code = "code" in error ? error.code : undefined;
        switch (code) {
            case "ECONNREFUSED":
            case "ECONNRESET":
            case "ETIMEDOUT":
            case "ENOTFOUND":
            case "EPIPE":
                return { code, message: "Ошибка соединения при подготовке документа" };
        }
        return { code: "DOCUMENT_ERROR", message: "Не удалось подготовить документ" };
    }

    return { code: "UNKNOWN_ERROR", message: "Неизвестная ошибка подготовки документа" };
}
