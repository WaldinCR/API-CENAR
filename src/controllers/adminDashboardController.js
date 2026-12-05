
import * as adminDashboardService from "../services/adminDashboardService.js";

async function getDashboard(req, res, next) {
    try {
        const metrics = await adminDashboardService
            .getDashboardMetrics();

        res.set(
            "Cache-Control",
            "no-store"
        );

        return res.status(200).json(metrics);

    } catch (error) {
        return next(error);
    }
}

export {
    getDashboard
};
