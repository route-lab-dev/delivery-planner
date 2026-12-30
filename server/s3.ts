import { S3Client } from "@aws-sdk/client-s3";
import { PutObjectCommand, GetObjectCommand, NoSuchKey } from "@aws-sdk/client-s3";

function getEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Environment variable ${name} is not defined`);
    }

    return value;
}

export const s3 = new S3Client({
    endpoint: getEnv("S3_ENDPOINT"),
    region: getEnv("S3_REGION"),
    credentials: {
        accessKeyId: getEnv("S3_ACCESS_KEY_ID"),
        secretAccessKey: getEnv("S3_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: true,
});

export async function uploadDocument(key: string, html: string) {
    const command = new PutObjectCommand({
        Bucket: getEnv("S3_BUCKET"),
        Key: key,
        Body: html,
        ContentType: "text/html; charset=utf-8",
    });

    return s3.send(command);
}

export async function getDocument(key: string): Promise<string> {
    try {
        const command = new GetObjectCommand({
            Bucket: getEnv("S3_BUCKET"),
            Key: key,
        });

        const response = await s3.send(command);
        const body = await response.Body?.transformToString();

        if (body === undefined) {
            throw new Error(`Документ "${key}" не имеет body`);
        }

        return body;
    } catch (error) {
        if (error instanceof NoSuchKey) {
            throw new Error(`Документ "${key}" не найден`, { cause: error });
        } else {
            throw error;
        }
    }
}
