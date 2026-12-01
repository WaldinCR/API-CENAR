
export const getPaginationOptions = (query = {}) => {
    const page = Math.max(
        1,
        parseInt(query.page, 10) || 1
    );

    const pageSize = Math.min(
        100,
        Math.max(1, parseInt(query.pageSize, 10) || 10)
    );

    const skip = (page - 1) * pageSize;

    return {
        page,
        pageSize,
        skip,
        limit: pageSize
    };
};

export const createPaginationResponse = ({
    data,
    total,
    page,
    pageSize
}) => {
    const totalPages = Math.ceil(total / pageSize);

    return {
        success: true,
        data,
        pagination: {
            total,
            page,
            pageSize,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};
