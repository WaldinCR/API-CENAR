
export const getSortOptions = (
    query = {},
    allowedFields = []
) => {
    const sortBy = allowedFields.includes(query.sortBy)
        ? query.sortBy
        : null;

    if (!sortBy) {
        return {};
    }

    const direction =
        query.sortDirection?.toLowerCase() === "asc"
            ? 1
            : -1;

    return {
        [sortBy]: direction
    };
};

export const getSearchFilter = (
    search,
    fields = []
) => {
    if (!search || !fields.length) {
        return {};
    }

    const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
    );

    return {
        $or: fields.map(field => ({
            [field]: searchRegex
        }))
    };
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};
