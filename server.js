import express from 'express';
import cors from 'cors';
import * as cloudProviderHub from './cloud-provider-hub.js';

const app = express();
app.use(cors()); // Allow requests from your frontend
app.use(express.json());

// Endpoint to get the current status of all configured infrastructure
app.post('/api/status', async (req, res) => {
    const { integrations } = req.body;
    try {
        const status = await cloudProviderHub.getOverallStatus(integrations || []);
        res.json(status);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch infrastructure status.' });
    }
});

// Endpoint to execute a command from the AI on a specific cloud provider
app.post('/api/execute', async (req, res) => {
    const { command, integrationConfig } = req.body; // integrationConfig now contains provider info and creds
    try {
        const result = await cloudProviderHub.executeAction(command, integrationConfig);
        res.json({ message: 'Execution successful', details: result });
    } catch (error) {
        res.status(500).json({ message: `Execution failed: ${error.message}` });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
