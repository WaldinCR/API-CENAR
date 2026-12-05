
import {
    User,
    Order,
    Product,
    ROLES
} from "../models/index.model.js";

function getTodayRange() {
    const offset = -4 * 60 * 60 * 1000;

    const localDate = new Date(
        Date.now() + offset
    );

    const start = new Date(
        Date.UTC(
            localDate.getUTCFullYear(),
            localDate.getUTCMonth(),
            localDate.getUTCDate()
        ) - offset
    );

    const end = new Date(
        start.getTime() + 24 * 60 * 60 * 1000
    );

    return {
        start,
        end
    };
}

async function getUserMetrics() {
    const results = await User.aggregate([
        {
            $match: {
                role: {
                    $in: [
                        ROLES.CLIENT,
                        ROLES.DELIVERY,
                        ROLES.COMMERCE
                    ]
                }
            }
        },
        {
            $group: {
                _id: {
                    role: "$role",
                    isActive: "$isActive"
                },
                total: {
                    $sum: 1
                }
            }
        }
    ]);

    const metrics = {
        clients: {
            active: 0,
            inactive: 0
        },
        deliveries: {
            active: 0,
            inactive: 0
        },
        commerces: {
            active: 0,
            inactive: 0
        }
    };

    const roleMapping = {
        [ROLES.CLIENT]: "clients",
        [ROLES.DELIVERY]: "deliveries",
        [ROLES.COMMERCE]: "commerces"
    };

    for (const result of results) {
        const key = roleMapping[result._id.role];

        const status = result._id.isActive
            ? "active"
            : "inactive";

        if (key) {
            metrics[key][status] = result.total;
        }
    }

    for (const key of Object.keys(metrics)) {
        metrics[key].total =
            metrics[key].active +
            metrics[key].inactive;
    }

    return metrics;
}

async function getDashboardMetrics() {
    const {
        start,
        end
    } = getTodayRange();

    const [
        totalOrders,
        todayOrders,
        totalProducts,
        userMetrics
    ] = await Promise.all([
        Order.countDocuments(),

        Order.countDocuments({
            createdAt: {
                $gte: start,
                $lt: end
            }
        }),

        Product.countDocuments(),

        getUserMetrics()
    ]);

    return {
        orders: {
            total: totalOrders,
            today: todayOrders
        },

        commerces: userMetrics.commerces,

        clients: userMetrics.clients,

        deliveries: userMetrics.deliveries,

        products: {
            total: totalProducts
        }
    };
}

export {
    getDashboardMetrics
};
