import { Queue } from "bullmq";

const queue = new Queue("documents", {
    connection: {
        host: "127.0.0.1",
        port: 6379,
    },
});

const documentsTest = ["doc1", "doc2", "doc3"];

try {
    for (const doc of documentsTest) {
        await queue.add(
            "document-gen",
            {
                documentId: doc,
            },
            {
                attempts: 3,
                backoff: {
                    type: "fixed",
                    delay: 3000,
                },
            },
        );
    }

    const count = await queue.getWaitingCount();
    console.log(count);
} catch (err) {
    console.log(err);
} finally {
    await queue.close();
}
