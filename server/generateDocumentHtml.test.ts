import assert from "node:assert/strict";
import { test } from "node:test";
import { generateDocumentHtml, type DocumentData } from "./generateDocumentHtml.ts";

const data: DocumentData = {
    id: "123456",
    last_name: " Иванов ",
    first_name: "Иван",
    middle_name: "Иванович",
    phone: "+79991234567",
    address: "Москва, ул. Ленина, д. 5",
    slot_from: "10:00:00",
    slot_to: "12:00:00",
};

test("renders a printable document from a meeting", () => {
    const html = generateDocumentHtml(data);
    for (const text of [
        '<meta charset="utf-8">',
        data.id,
        "Иванов Иван Иванович",
        "+79991234567",
        data.address,
        "10:00–12:00",
        "Дата",
        "Подпись",
    ]) {
        assert.ok(html.includes(text), text);
    }
});

test("leaves the entire recipient line blank for any missing name part", () => {
    for (const part of ["first_name", "last_name", "middle_name"]) {
        for (const value of [null, "", "   "]) {
            const html = generateDocumentHtml({ ...data, [part]: value });
            assert.match(html, /Получатель<\/dt>\s*<dd><\/dd>/);
            assert.ok(html.includes("+79991234567"));
        }
    }
});

test("leaves writable fields for a meeting without a client", () => {
    const html = generateDocumentHtml({
        ...data,
        first_name: null,
        last_name: null,
        middle_name: null,
        phone: null,
    });
    assert.match(html, /Телефон<\/dt>\s*<dd><\/dd>/);
    assert.doesNotMatch(html, /null|undefined|Не указано/);
});

test("renders dynamic text as text even if it contains markup", () => {
    const html = generateDocumentHtml({
        ...data,
        address: "<script>&</script>",
        last_name: "О'Брайен",
        first_name: '"Иван"',
    });
    assert.ok(html.includes("&lt;script&gt;&amp;&lt;/script&gt;"));
    assert.ok(html.includes("О&#39;Брайен &quot;Иван&quot;"));
    assert.ok(!html.includes("<script>"));
});
