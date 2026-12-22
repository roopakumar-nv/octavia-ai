package com.octavia.service;

import com.octavia.model.RoiRequest;
import com.octavia.model.RoiResponse;
import org.springframework.stereotype.Service;

@Service
public class RoiService {

    /**
     * Transparent planning estimate, mirrored by the frontend fallback:
     * support savings from automated tickets plus revenue lift assuming
     * 2% of reached customers buy in a month at the average order value.
     */
    public RoiResponse calculate(RoiRequest request) {
        double supportSavings = request.monthlyTickets()
                * (request.automationRate() / 100.0)
                * request.agentCostPerTicket();
        double revenueLift = request.customers()
                * (request.conversionLift() / 100.0)
                * 0.02
                * request.avgOrderValue();
        double monthly = supportSavings + revenueLift;
        return new RoiResponse(round(supportSavings), round(revenueLift), round(monthly), round(monthly * 12));
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
