// This module integrates with the AWS SDK to perform real actions.
import { EC2Client, RebootInstancesCommand, DescribeInstanceStatusCommand } from "@aws-sdk/client-ec2";

// This function translates natural language commands into SDK calls using credentials from the frontend.
export const executeInfrastructureAction = async (command, integrationConfig) => {
    console.log(`Executing AWS command: "${command}" with integration: ${integrationConfig?.name}`);
    
    // Validate that credentials have been passed from the frontend
    if (!integrationConfig || !integrationConfig.creds?.apiKey || !integrationConfig.creds?.apiSecret) {
         throw new Error("AWS integration is not configured or missing credentials.");
    }

    // Initialize the EC2 client with credentials passed from the frontend integration settings
    const ec2Client = new EC2Client({
        region: "us-east-1", // This could also be part of the config in a real app
        credentials: {
            accessKeyId: integrationConfig.creds.apiKey,
            secretAccessKey: integrationConfig.creds.apiSecret,
        }
    });

    const lowerCaseCommand = command.toLowerCase();

    // Simple, hardcoded mapping for demonstration. A real system would be more dynamic.
    if (lowerCaseCommand.includes('restart') && (lowerCaseCommand.includes('api gateway') || lowerCaseCommand.includes('ec2'))) {
        // Assume a mapping from "API Gateway" to a specific EC2 instance ID
        const params = { InstanceIds: ['i-1234567890abcdef0'] }; // Hardcoded instance ID for demo
        const rebootCommand = new RebootInstancesCommand(params);
        try {
            await ec2Client.send(rebootCommand);
            return { status: 'Success', message: 'Reboot command sent to API Gateway (EC2) instance.' };
        } catch (error) {
            console.error("AWS SDK Error:", error);
            // Provide a more user-friendly error message for the frontend
            throw new Error(`AWS Error: ${error.name}. Check if credentials and permissions are valid.`);
        }
    }

    // Default response for unhandled commands
    return { status: 'Skipped', message: `Command "${command}" is a valid action but no AWS SDK call is configured for it.` };
};

// This function attempts to fetch real status from AWS, falling back to static mock data on failure.
export const getInfrastructureStatus = async (integrationConfig) => {
    try {
        // If no integration is provided, we can't get real status.
        if (!integrationConfig) {
            throw new Error("No AWS integration configured to fetch status.");
        }
        
        const ec2Client = new EC2Client({ 
            region: "us-east-1",
            credentials: {
                accessKeyId: integrationConfig.creds.apiKey,
                secretAccessKey: integrationConfig.creds.apiSecret,
            }
        });

        const params = { InstanceIds: ['i-1234567890abcdef0'], IncludeAllInstances: true };
        const command = new DescribeInstanceStatusCommand(params);
        const response = await ec2Client.send(command);

        let apiGatewayStatus = {
            label: 'API Gateway (EC2)',
            status: 'Offline',
            health: 'error',
            value: 0,
            unit: 'req/s'
        };

        if (response.InstanceStatuses && response.InstanceStatuses.length > 0) {
             const status = response.InstanceStatuses[0];
             // Translate the AWS status to the format your frontend expects
             apiGatewayStatus = {
                label: 'API Gateway (EC2)',
                status: status.InstanceState.Name,
                health: status.SystemStatus.Status === 'ok' && status.InstanceStatus.Status === 'ok' ? 'ok' : 'warn',
                value: 85, // This value would ideally come from a monitoring service like CloudWatch
                unit: 'req/s'
            };
        }
        
        return [apiGatewayStatus];

    } catch (error) {
        console.warn(`\n[WARN] Could not fetch real AWS status for ${integrationConfig?.name || 'default'}. Falling back to static data. Error:`, error.name);
        // Fallback to static data if the AWS SDK call fails
        return [
            { label: 'Core Servers', status: 'Online', health: 'ok', value: 25, unit: '%' },
            { label: 'API Gateway (EC2)', status: 'Unknown (AWS Error)', health: 'warn', value: 0, unit: 'req/s' },
            { label: 'Network Fabric', status: 'Healthy', health: 'ok', value: 15, unit: 'Gbps' },
            { label: 'Storage Array', status: 'Optimal', health: 'ok', value: 40, unit: 'TB' },
            { label: 'Firewall', status: 'Active', health: 'ok', value: 500, unit: 'conn' },
            { label: 'Legacy DB', status: 'Degraded', health: 'error', value: 92, unit: '%' },
        ];
    }
};
