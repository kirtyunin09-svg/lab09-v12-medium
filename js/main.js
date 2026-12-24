'use strict';

/* --- Исходные данные: датчики умного земледелия --- */
const sensors = [
    { id: 1, zone: 'Зона A', type: 'Влажность', value: 42, status: 'ok', time: '08:10' },
    { id: 2, zone: 'Зона A', type: 'Температура', value: 27, status: 'warning', time: '08:12' },
    { id: 3, zone: 'Зона B', type: 'Влажность', value: 31, status: 'ok', time: '08:15' },
    { id: 4, zone: 'Зона B', type: 'Температура', value: 33, status: 'error', time: '08:17' },
    { id: 5, zone: 'Зона C', type: 'Влажность', value: 55, status: 'ok', time: '08:20' },
    { id: 6, zone: 'Зона C', type: 'Освещённость', value: 780, status: 'warning', time: '08:22' },
    { id: 7, zone: 'Зона A', type: 'Освещённость', value: 920, status: 'ok', time: '08:25' }
];

/* --- reduce: группировка по зонам --- */
const byZone = sensors.reduce((acc, sensor) => {
    if (!acc[sensor.zone]) {
        acc[sensor.zone] = [];
    }
    acc[sensor.zone].push(sensor);
    return acc;
}, {});

const zoneSummary = Object.entries(byZone).map(([zone, list]) => {
    const avg = list.reduce((sum, s) => sum + s.value, 0) / list.length;
    return `${zone}: датчиков=${list.length}, среднее=${avg.toFixed(1)}`;
});

/* --- sort: по двум полям (сначала статус, затем время) --- */
const statusOrder = { error: 0, warning: 1, ok: 2 };

const sortedByStatusTime = [...sensors].sort((a, b) => {
    const byStatus = statusOrder[a.status] - statusOrder[b.status];
    if (byStatus !== 0) {
        return byStatus;
    }
    return a.time.localeCompare(b.time);
});

/* --- Короткозамыкание some / every на большом массиве --- */
const bigArray = Array.from({ length: 100000 }, (_, i) => ({
    id: i,
    value: i % 100
}));

let someChecks = 0;
const hasHigh = bigArray.some(item => {
    someChecks++;
    return item.value > 90;
});

let everyChecks = 0;
const allValid = bigArray.every(item => {
    everyChecks++;
    return item.value >= 0;
});

/* --- find / findIndex по нескольким условиям --- */
const firstErrorAfter = sensors.find(
    s => s.status === 'error' && s.time > '08:00'
);
const firstErrorAfterIndex = sensors.findIndex(
    s => s.status === 'error' && s.time > '08:00'
);

/* --- split / join: CSV-строка --- */
const csv = sensors
    .map(s => [s.time, s.zone, s.type, s.value, s.status].join(','))
    .join('\n');

const parsedRows = csv.split('\n').map(line => {
    const [time, zone, type, value, status] = line.split(',');
    return { time, zone, type, value: Number(value), status };
});

/* --- Вывод результатов --- */
renderList('group-results', [
    ...zoneSummary,
    `Всего зон: ${Object.keys(byZone).length}`
]);

renderList('sort-results', sortedByStatusTime.map(
    s => `${s.time} | ${s.status} | ${s.zone} | ${s.type} = ${s.value}`
));

renderList('short-circuit-results', [
    `some остановился после ${someChecks} проверок (из ${bigArray.length})`,
    `every остановился после ${everyChecks} проверок (из ${bigArray.length})`,
    `Есть ли значение > 90: ${hasHigh}`,
    `Все ли значения >= 0: ${allValid}`
]);

renderList('find-results', [
    firstErrorAfter
        ? `Первая ошибка после 08:00: ${firstErrorAfter.time} — ${firstErrorAfter.zone}, ${firstErrorAfter.type}`
        : 'Ошибок после 08:00 не найдено',
    firstErrorAfterIndex !== -1
        ? `Индекс первой ошибки: ${firstErrorAfterIndex}`
        : 'Индекс: -1'
]);

renderList('csv-results', [
    `CSV-строка (${parsedRows.length} строк):`,
    ...parsedRows.map(r => `  ${r.time}, ${r.zone}, ${r.type}, ${r.value}, ${r.status}`)
]);

/* --- Утилита вывода --- */
function renderList(containerId, items) {
    const container = document.getElementById(containerId);
    items.forEach(text => {
        const li = document.createElement('li');
        li.className = 'panel__item';
        li.textContent = text;
        container.appendChild(li);
    });
}
