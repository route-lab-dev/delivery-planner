import assert from "node:assert/strict";
import { test } from "node:test";
import { NoSuchKey, PutObjectCommand } from "@aws-sdk/client-s3";

Object.assign(process.env, {
    S3_ENDPOINT: "http://127.0.0.1:1",
    S3_REGION: "us-east-1",
    S3_BUCKET: "test-documents",
    S3_ACCESS_KEY_ID: "test",
    S3_SECRET_ACCESS_KEY: "test",
});

const { getDocument, uploadDocument, s3 } = await import("./s3.ts");
const key = "test.html";

test("uploadDocument sends HTML with a UTF-8 content type", async (t) => {
    const html = "<p>Документ</p>";
    const send = t.mock.method(s3, "send", async () => ({}));
    await uploadDocument(key, html);
    assert.equal(send.mock.callCount(), 1);
    const [command] = send.mock.calls[0].arguments;
    assert.ok(command instanceof PutObjectCommand);
    assert.deepEqual(command.input, {
        Bucket: "test-documents",
        Key: key,
        Body: html,
        ContentType: "text/html; charset=utf-8",
    });
});

for (const html of ["", "<p>Документ</p>"]) {
    test(`getDocument returns ${JSON.stringify(html)} unchanged`, async (t) => {
        t.mock.method(s3, "send", async () => ({
            Body: { transformToString: async () => html },
        }));
        assert.equal(await getDocument(key), html);
    });
}

test("getDocument rejects a response without Body", async (t) => {
    t.mock.method(s3, "send", async () => ({ Body: undefined }));
    await assert.rejects(getDocument(key), { message: 'Документ "test.html" не имеет body' });
});

test("getDocument reports a missing key and preserves the cause", async (t) => {
    const cause = new NoSuchKey({ message: "Missing key", $metadata: { httpStatusCode: 404 } });
    t.mock.method(s3, "send", async () => {
        throw cause;
    });
    await assert.rejects(getDocument(key), { message: 'Документ "test.html" не найден', cause });
});

test("getDocument propagates a connection failure unchanged", async (t) => {
    const failure = new Error("ECONNREFUSED");
    t.mock.method(s3, "send", async () => {
        throw failure;
    });
    await assert.rejects(getDocument(key), (error) => error === failure);
});
