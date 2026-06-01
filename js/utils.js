export function getAmount(operation) {
    const amount = Number(operation.amount);
    return Number.isNaN(amount) ? 0 : amount;
}

export function getDateTime(operation) {
    const dateTime = new Date(operation.date).getTime();
    return Number.isNaN(dateTime) ? Number(operation.id) : dateTime;
}
