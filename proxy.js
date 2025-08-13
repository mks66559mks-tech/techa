// proxy.js
import express from "express";
import WebSocket from "ws";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/aadhaar-status", (req, res) => {
    const eid = req.query.eid;
    if (!eid) {
        return res.status(400).json({ status: "ERROR", message: "EID is required" });
    }

    const wsUrl = "wss://aadhaarmitra.uidai.gov.in/ws/v/0f7ac9ac-6bab-403a-894d-1b2aeca05a5213950645";
    const ws = new WebSocket(wsUrl);

    ws.on("open", () => {
        const payload = {
            formType: "SINGLE_FORM",
            form_data: { eid: eid, handler: "check_update_status" },
            type: "FORM",
            sendType: "visitor.form.submit",
            language: "eng"
        };
        ws.send(JSON.stringify(payload));
    });

    ws.on("message", (message) => {
        try {
            const data = JSON.parse(message);
            res.json({ status: "OK", data: data });
        } catch {
            res.status(500).json({ status: "ERROR", message: "Invalid JSON from Aadhaar server" });
        } finally {
            ws.close();
        }
    });

    ws.on("error", (err) => {
        res.status(500).json({ status: "ERROR", message: err.message });
    });
});

app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});
