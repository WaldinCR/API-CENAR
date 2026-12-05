
export const ROLES = Object.freeze({
    ADMIN: 'Admin',
    CLIENT: 'Client',
    DELIVERY: 'Delivery',
    COMMERCE: 'Commerce'
});

export const ORDER_STATUS = Object.freeze({
    PENDING: 'Pending',
    IN_PROGRESS: 'InProgress',
    COMPLETED: 'Completed'
});

export const CONFIGURATION_TYPES = Object.freeze([
    'number',
    'string',
    'boolean'
]);

export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
