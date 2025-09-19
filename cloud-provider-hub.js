import * as aws from './aws-service.js';
import * as gcp from './gcp-service.js';
import * as azure from './azure-service.js';

const providers = { aws, gcp, azure };

export const getOverallStatus = async (integrations) => {
    let allStatuses = [];
    
    // If no integrations are configured, return the default AWS fallback data to keep the UI populated on first load.
    if (!integrations || integrations.length === 0) {
        return aws.getInfrastructureStatus(null);
    }

    for (const integration of integrations) {
        const provider = providers[integration.provider];
        if (provider) {
            try {
                const status = await provider.getInfrastructureStatus(integration);
                allStatuses = [...allStatuses, ...status];
            } catch (error) {
                console.error(`Error fetching status for ${integration.name}:`, error);
                // Add an error status to the UI to indicate a problem with this integration
                allStatuses.push({ label: `${integration.name} (${integration.provider.toUpperCase()})`, status: 'Error', health: 'error', value: 0, unit: 'N/A' });
            }
        }
    }
    return allStatuses;
};

export const executeAction = async (command, integrationConfig) => {
    const providerName = integrationConfig?.provider;
    const provider = providers[providerName];

    if (!provider) {
        throw new Error(`Provider "${providerName}" is not supported.`);
    }
    return provider.executeInfrastructureAction(command, integrationConfig);
};
