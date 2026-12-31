import assert from "node:assert/strict";
import { test } from "node:test";
import { S3ServiceException } from "@aws-sdk/client-s3";
import { DatabaseError } from "pg";
import { normalizeError } from "./documentError.ts";

test("identifies PostgreSQL errors by SQLSTATE and constraint", () => {
    const error = new DatabaseError("private data", 0, "error");
    error.code = "22P02";
    assert.equal(normalizeError(error).code, "22P02");
    error.code = "23514";
    error.constraint = "chk_documents_attempts";
    assert.match(normalizeError(error).message, /попыток/);
    error.constraint = "other_check";
    assert.doesNotMatch(normalizeError(error).message, /попыток|private data/);
});

test("keeps the S3 error name without persisting the SDK message", () => {
    const error = new S3ServiceException({
        name: "AccessDenied",
        message: "private data",
        $fault: "client",
        $metadata: { httpStatusCode: 403 },
    });
    assert.deepEqual(normalizeError(error), {
        code: "AccessDenied",
        message: "Нет доступа к хранилищу S3",
    });
});

test("distinguishes network errors, application errors and unknown exceptions", () => {
    const network = Object.assign(new Error("private data"), { code: "ECONNREFUSED" });
    assert.equal(normalizeError(network).code, "ECONNREFUSED");
    assert.equal(normalizeError(new Error()).code, "DOCUMENT_ERROR");
    assert.equal(normalizeError(null).code, "UNKNOWN_ERROR");
    for (const error of [network, new Error("private data"), "private data"]) {
        assert.doesNotMatch(JSON.stringify(normalizeError(error)), /private data/);
    }
});
