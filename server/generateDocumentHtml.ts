export interface DocumentData {
    id: string;
    last_name: string | null;
    first_name: string | null;
    middle_name: string | null;
    phone: string | null;
    address: string;
    slot_from: string;
    slot_to: string;
}

function escapeHtml(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export function generateDocumentHtml(data: DocumentData): string {
    const names = [data.last_name, data.first_name, data.middle_name].map((part) => part?.trim());
    const recipient = names.every(Boolean) ? names.join(" ") : "";
    const interval = `${data.slot_from.slice(0, 5)}–${data.slot_to.slice(0, 5)}`;

    return `<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <title>Акт приёма-передачи банковского продукта</title>
    <style>
        @page { size: A4; margin: 22mm 20mm; }
        body { max-width: 170mm; margin: 0 auto; font: 12pt/1.5 Arial, sans-serif; color: #172330; }
        h1 { font-size: 19pt; line-height: 1.2; margin: 0 0 4mm; }
        header { padding-bottom: 6mm; border-bottom: 2px solid; overflow-wrap: anywhere; }
        dl { display: grid; grid-template-columns: 44mm 1fr; row-gap: 6mm; margin: 12mm 0; }
        dd { margin: 0; min-height: 7mm; border-bottom: 1px solid #87909a; overflow-wrap: anywhere; }
        footer { display: flex; gap: 12mm; margin-top: 20mm; break-inside: avoid; }
        footer span { display: flex; flex: 1; gap: 4mm; }
        footer span::after { content: ""; flex: 1; border-bottom: 1px solid; }
    </style>
</head>
<body>
    <header>
        <h1>Акт приёма-передачи банковского продукта</h1>
        Документ № ${escapeHtml(data.id)}
    </header>
    <dl>
        <dt>Получатель</dt><dd>${escapeHtml(recipient)}</dd>
        <dt>Телефон</dt><dd>${escapeHtml(data.phone?.trim() ?? "")}</dd>
        <dt>Адрес встречи</dt><dd>${escapeHtml(data.address)}</dd>
        <dt>Время встречи</dt><dd>${escapeHtml(interval)}</dd>
    </dl>
    <p>Подтверждаю получение банковского продукта.</p>
    <footer><span>Дата</span><span>Подпись</span></footer>
</body>
</html>`;
}
