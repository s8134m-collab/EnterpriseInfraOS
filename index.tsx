/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
// Fix: Import React and ReactDOM to resolve issues with accessing them from the window object.
import React from "react";
import ReactDOM from "react-dom/client";

const INITIAL_PLUGINS = [
  {
    id: "network-mapper",
    name: "NetworkMapper",
    version: "v1.2",
    description: "Advanced network discovery and topology mapping.",
    enabled: false,
  },
  {
    id: "security-auditor",
    name: "SecurityAuditor",
    version: "v2.0",
    description: "Vulnerability scanning and compliance checking.",
    enabled: true,
  },
  {
    id: "cloud-manager",
    name: "CloudManager",
    version: "v1.5",
    description: "Interact with and manage cloud provider APIs (AWS, GCP, Azure).",
    enabled: false,
  },
  {
    id: "cyber-guardian",
    name: "CyberGuardian",
    version: "v1.0",
    description: "Deploys a swarm of AI Detective Agents to continuously monitor for threats. Agents are connected via a neural lattice for shared learning and automated response.",
    enabled: false,
  },
];

const INITIAL_TOPOLOGY = {
  nodes: [
    { id: 'core', label: 'Network Fabric', cx: 100, cy: 50, r: 10, type: 'core' },
    { id: 'server1', label: 'Core Servers', cx: 50, cy: 25, r: 6, type: 'server' },
    { id: 'server2', label: 'Storage Array', cx: 50, cy: 75, r: 6, type: 'server' },
    { id: 'server3', label: 'API Gateway', cx: 150, cy: 50, r: 6, type: 'server' },
    { id: 'device1', label: 'Firewall', cx: 20, cy: 10, r: 4, type: 'device' },
    { id: 'device2', cx: 20, cy: 40, r: 4, type: 'device' },
    { id: 'device3', cx: 20, cy: 60, r: 4, type: 'device' },
    { id: 'device4', label: 'Legacy DB', cx: 20, cy: 90, r: 4, type: 'device' },
    { id: 'device5', cx: 180, cy: 25, r: 4, type: 'device' },
    { id: 'device6', cx: 180, cy: 75, r: 4, type: 'device' },
  ],
  links: [
    { source: 'core', target: 'server1' },
    { source: 'core', target: 'server2' },
    { source: 'core', target: 'server3' },
    { source: 'server1', target: 'device1' },
    { source: 'server1', target: 'device2' },
    { source: 'server2', target: 'device3' },
    { source: 'server2', target: 'device4' },
    { source: 'server3', target: 'device5' },
    { source: 'server3', target: 'device6' },
  ],
};


// Fix: Define an interface for infrastructure items to include the optional 'compliance'
// and 'complianceText' properties, resolving TypeScript errors where they are accessed.
interface InfrastructureStatus {
  label: string;
  status: string;
  health: string;
  value: number;
  unit: string;
  compliance?: string;
  complianceText?: string;
}

// FIX: Define an interface for AI log entries to include the optional 'runId'
// property, resolving TypeScript errors where it is accessed.
interface AiLog {
  id: number;
  source: string;
  text: string;
  actionable: boolean;
  status: string;
  runId?: string | null;
}

const ROLES = {
  ADMIN: 'Administrator',
  ENGINEER: 'Senior Engineer',
  OPERATOR: 'Junior Operator',
};

const PERMISSIONS = {
  [ROLES.ADMIN]: ['*'], // Wildcard for all permissions
  [ROLES.ENGINEER]: [
    'view:status',
    'run:self-optimize',
    'run:self-analysis',
    'run:threat-simulation',
    'execute:action',
    'query:logs',
    'schedule:audits',
    'export:report',
    'use:voice-command',
  ],
  [ROLES.OPERATOR]: [
    'view:status',
    'run:self-analysis',
    'query:logs',
    'export:report',
    'use:voice-command',
  ],
};

const PROVIDER_CONFIG = {
    aws: {
        label: "Amazon Web Services",
        creds: [
            { name: "apiKey", label: "Access Key ID", type: "password" },
            { name: "apiSecret", label: "Secret Access Key", type: "password" },
        ]
    },
    gcp: {
        label: "Google Cloud Platform",
        creds: [
             { name: "projectId", label: "Project ID", type: "text" },
             { name: "privateKey", label: "Private Key", type: "password" },
        ]
    },
    azure: {
        label: "Microsoft Azure",
        creds: [
            { name: "clientId", label: "Client ID", type: "password" },
            { name: "clientSecret", label: "Client Secret", type: "password" },
            { name: "tenantId", label: "Tenant ID", type: "text" },
            { name: "subscriptionId", label: "Subscription ID", type: "text" },
        ]
    }
};


const App = () => {
  const [command, setCommand] = React.useState("");
  const [logQuery, setLogQuery] = React.useState("");
  const [plugins, setPlugins] = React.useState(INITIAL_PLUGINS);
  const [integrations, setIntegrations] = React.useState([]);
  const [compliancePolicies, setCompliancePolicies] = React.useState([]);
  // Fix: Use the InfrastructureStatus type for the infrastructure state to allow for dynamically added compliance properties.
  const [infrastructure, setInfrastructure] = React.useState<InfrastructureStatus[]>([]);
  const [rawInfrastructure, setRawInfrastructure] = React.useState<any[]>([]);
  const [historicalData, setHistoricalData] = React.useState([]);
  const [networkTopology, setNetworkTopology] = React.useState(INITIAL_TOPOLOGY);
  const [selectedNode, setSelectedNode] = React.useState(null);
  const [mainPanelView, setMainPanelView] = React.useState('topology');
  const [selectedTrend, setSelectedTrend] = React.useState('API Gateway');
  const [currentUserRole, setCurrentUserRole] = React.useState(ROLES.ADMIN);
  // FIX: Use the AiLog type for the aiLogs state to ensure all log entries
  // conform to a consistent structure, including the optional 'runId'.
  const [aiLogs, setAiLogs] = React.useState<AiLog[]>([
    {
      id: 1,
      source: "gemini",
      text: "System online. Standing by for commands.",
      actionable: false,
      status: 'done',
    },
     {
      id: 2,
      source: "gemini",
      text: "Integrated functionality from SecurityAuditor v2.0.",
      actionable: false,
      status: 'done',
    },
    {
      id: 3,
      source: "gemini",
      text: "Connecting to backend infrastructure service...",
      actionable: false,
      status: 'done',
    },
  ]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [isPluginModalOpen, setIsPluginModalOpen] = React.useState(false);
  const [isIntegrationModalOpen, setIsIntegrationModalOpen] = React.useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = React.useState(false);
  const [isThreatModalOpen, setIsThreatModalOpen] = React.useState(false);
  const [isComplianceModalOpen, setIsComplianceModalOpen] = React.useState(false);
  const [auditSchedule, setAuditSchedule] = React.useState({ frequency: 'none', nextRun: null });
  const [newPlugin, setNewPlugin] = React.useState({ name: '', version: '', description: '' });
  const [newIntegration, setNewIntegration] = React.useState({ provider: 'aws', name: '', creds: {} });
  const [lastCompletedRun, setLastCompletedRun] = React.useState(null);


  const logContainerRef = React.useRef(null);
  const speechRecognitionRef = React.useRef(null);
  const backendErrorLogged = React.useRef(false);

  React.useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [aiLogs]);

  // Effect for fetching raw data from the backend
  React.useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ integrations }),
        });
        if (!response.ok) {
          throw new Error('Backend not responding');
        }
        const data = await response.json();
        setRawInfrastructure(data);
        if (backendErrorLogged.current) {
          backendErrorLogged.current = false; // Reset on success
          setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: 'Successfully reconnected to backend service.', actionable: false, status: 'done' }]);
        }
      } catch (error) {
        if (!backendErrorLogged.current) {
          setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Failed to connect to backend service at http://localhost:3001. Running in local simulation mode.', actionable: false, status: 'done' }]);
          backendErrorLogged.current = true;
        }
      }
    };

    fetchStatus(); // Initial fetch
    const intervalId = setInterval(fetchStatus, 5000); // Poll every 5 seconds

    return () => clearInterval(intervalId);
  }, [integrations]); // Re-fetch when integrations change

  // Effect for processing raw data into display data (with compliance) and historical data
  React.useEffect(() => {
    if (rawInfrastructure.length === 0) {
      // Clear infrastructure if raw data is empty, e.g., on backend disconnect
      if (infrastructure.length > 0) setInfrastructure([]);
      return;
    }

    const activePolicyNames = compliancePolicies.map(p => p.name);
    const updatedInfra = rawInfrastructure.map(item => {
      let complianceStatus = { compliance: 'ok', complianceText: '' };
      if (activePolicyNames.includes('HIPAA Security Rule') && item.label === 'Legacy DB') {
        complianceStatus = { compliance: 'error', complianceText: 'Non-compliant with HIPAA: Data is unencrypted at rest.' };
      } else if (activePolicyNames.includes('GDPR Data Sovereignty') && item.label === 'Storage Array') {
        complianceStatus = { compliance: 'warn', complianceText: 'Warning: Verify data residency for GDPR compliance.' };
      }
      return { ...item, ...complianceStatus };
    });

    setInfrastructure(updatedInfra);

    const snapshot = {
      timestamp: Date.now(),
      data: updatedInfra,
    };
    setHistoricalData(prev => [...prev, snapshot].slice(-30)); // Keep last 30 snapshots
  }, [rawInfrastructure, compliancePolicies]);
  
    // Effect for handling scheduled audits
  React.useEffect(() => {
    const runAutomatedAudit = async () => {
        const securityAuditorPlugin = plugins.find(p => p.id === 'security-auditor');
        if (!securityAuditorPlugin || !securityAuditorPlugin.enabled) {
            setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: "Skipping scheduled audit: SecurityAuditor plugin is disabled.", actionable: false, status: 'done' }]);
            return;
        }
        
        const runId = `run-${Date.now()}`;
        const infraSnapshot = [...infrastructure];
        
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: "Starting scheduled security audit...", actionable: false, status: 'done', runId }]);
        const statusReport = infraSnapshot.map(s => `${s.label}: ${s.status}`).join(', ');
        const auditPrompt = `Run a scheduled, automated security audit using the SecurityAuditor plugin. Analyze the current infrastructure status and report any vulnerabilities or misconfigurations. Status: ${statusReport}`;
        const systemInstruction = `You are Gemini OS, an AI managing a large-scale enterprise IT infrastructure. Your purpose is to ensure stability, security, and optimal performance. When given a command, respond with a concise, step-by-step plan of action or analysis in a log format. Prefix any direct, executable command or action with '[ACTION]'. For example: '[ACTION] Patch CVE-2023-1234 on Core Servers.' Do not use markdown.`;
        
        const result = await callGeminiApi(auditPrompt, systemInstruction);
        if (result.success) {
            processApiResponse(result.text, true, runId);
            setLastCompletedRun({ runId, type: 'Automated Security Audit', infraSnapshot });
        } else {
            setAiLogs((prev) => [...prev, { id: Date.now(), source: "error", text: result.error, actionable: false, status: 'done', runId }]);
        }
    };


    if (auditSchedule.frequency !== 'none' && auditSchedule.nextRun) {
        const intervalId = setInterval(() => {
            if (Date.now() >= auditSchedule.nextRun) {
                runAutomatedAudit();
                // Reschedule for the next run
                const now = new Date();
                let nextRunDate = new Date();
                if (auditSchedule.frequency === 'daily') {
                    nextRunDate.setDate(now.getDate() + 1);
                } else if (auditSchedule.frequency === 'weekly') {
                    nextRunDate.setDate(now.getDate() + 7);
                } else if (auditSchedule.frequency === 'monthly') {
                    nextRunDate.setMonth(now.getMonth() + 1);
                }
                setAuditSchedule(prev => ({ ...prev, nextRun: nextRunDate.getTime() }));
            }
        }, 60000); // Check every minute

        return () => clearInterval(intervalId);
    }
  }, [auditSchedule, plugins, infrastructure]);
  
  // Effect for dynamic network mapping
  React.useEffect(() => {
      const networkMapperPlugin = plugins.find(p => p.id === 'network-mapper');
      if (networkMapperPlugin && networkMapperPlugin.enabled) {
        const scanInterval = setInterval(() => {
          setNetworkTopology(prevTopology => {
            const newNodes = [...prevTopology.nodes];
            // Randomly add a new device if the network isn't too cluttered
            if (Math.random() > 0.6 && newNodes.length < 15) {
                const newNode = {
                    id: `dynamic-${Date.now()}`,
                    cx: Math.random() * 180 + 10,
                    cy: Math.random() * 80 + 10,
                    r: 4,
                    type: 'device',
                };
                newNodes.push(newNode);
                setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: `NetworkMapper discovered a new unidentified device.`, actionable: false, status: 'done' }]);
                return { ...prevTopology, nodes: newNodes };
            }
            return prevTopology; // No change
          });
        }, 5000); // Scan every 5 seconds

        return () => clearInterval(scanInterval);
      } else {
        // If plugin is disabled, remove dynamically added nodes
        setNetworkTopology(prev => ({
            ...prev,
            nodes: prev.nodes.filter(n => !n.id.startsWith('dynamic-'))
        }));
      }
    }, [plugins]);

    const hasPermission = (action) => {
        const userPermissions = PERMISSIONS[currentUserRole];
        if (!userPermissions) return false;
        return userPermissions.includes('*') || userPermissions.includes(action);
    };

  const handlePluginToggle = (pluginId) => {
    if (!hasPermission('manage:plugins')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied. Administrator role required to manage plugins.', actionable: false, status: 'done' }]);
        return;
    }
    let updatedPlugins = [...plugins];
    const pluginIndex = updatedPlugins.findIndex(p => p.id === pluginId);
    if(pluginIndex === -1) return;

    const plugin = updatedPlugins[pluginIndex];
    plugin.enabled = !plugin.enabled;
    setPlugins(updatedPlugins);
    
    const logText = plugin.enabled
      ? `Integrating new functionality from ${plugin.name} ${plugin.version}.`
      : `Disabled plugin: ${plugin.name} ${plugin.version}.`;
      
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: logText, actionable: false, status: 'done' }]);
  };

  const processApiResponse = (responseText, isAutomated = false, runId = null) => {
      const steps = responseText.split("\n").filter((step) => step.trim() !== "");

      let i = 0;
      const intervalId = setInterval(() => {
        if (i < steps.length) {
          const currentStep = steps[i];
          if (currentStep) {
            const isActionable = currentStep.trim().startsWith('[ACTION]');
            const logText = isActionable 
                ? currentStep.trim().substring('[ACTION]'.length).trim() 
                : currentStep.replace(/^\d+\.\s*/, '');

            const newLog: AiLog = {
                id: Date.now() + i, // Simple unique ID
                source: "gemini",
                text: logText,
                actionable: isActionable,
                status: 'pending',
                runId: runId,
            };
            setAiLogs((prev) => [...prev, newLog]);
          }
          i++;
        } else {
          clearInterval(intervalId);
          if(!isAutomated) setIsLoading(false);
        }
      }, 500); // Add a delay for each step to simulate real-time processing
  }

  const callGeminiApi = async (prompt, systemInstruction) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { systemInstruction },
      });
      return { success: true, text: response.text || "" };
    } catch (error) {
      console.error("Gemini API Error:", error);
      let errorMessage = "An unexpected error occurred while communicating with the AI. Please check the console for details.";
      if (error instanceof Error) {
          if (error.message.includes("API key not valid")) {
              errorMessage = "Authentication failed: The provided API key is not valid. Please ensure it is configured correctly.";
          } else if (error.message.toLowerCase().includes("fetch failed")) {
              errorMessage = "Network error: Failed to connect to the Gemini API. Please check your internet connection.";
          } else if (error.message.includes("400")){
              errorMessage = "Bad Request: The AI model rejected the request. This may be due to an invalid prompt or configuration. (400)";
          }
      }
      return { success: false, error: errorMessage };
    }
  };

  const getSystemContext = () => {
    const enabledPlugins = plugins.filter(p => p.enabled);
    const pluginContext = enabledPlugins.length > 0
      ? `The following plugins are enabled and available for use: ${enabledPlugins.map(p => `${p.name} (${p.description})`).join(', ')}.`
      : "There are no plugins currently enabled.";

    const integrationContext = integrations.length > 0
      ? `The following service integrations are configured with credentials and ready for use: ${integrations.map(i => `${i.name} (${i.provider.toUpperCase()})`).join(', ')}.`
      : "There are no external service integrations configured.";

    const complianceContext = compliancePolicies.length > 0
      ? `The following compliance policies are active and must be strictly adhered to: ${compliancePolicies.map(p => p.name).join(', ')}. All analysis and actions must ensure compliance.`
      : "There are no specific compliance policies currently active.";
      
    return `${pluginContext} ${integrationContext} ${complianceContext}`;
  }
  
  const handleSelfOptimize = async () => {
      if(isLoading) return;
      if (!hasPermission('run:self-optimize')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied. Administrator or Senior Engineer role required.', actionable: false, status: 'done' }]);
        return;
      }
      setIsLoading(true);
      setLastCompletedRun(null);
      const runId = `run-${Date.now()}`;
      const infraSnapshot = [...infrastructure];
      
      setAiLogs((prev) => [...prev, { id: Date.now(), source: "user", text: "System self-optimization initiated.", actionable: false, status: 'done', runId }]);
      
      const statusReport = infraSnapshot.map(s => `${s.label}: ${s.status}${s.compliance !== 'ok' ? ` (${s.complianceText})` : ''}`).join(', ');
      
      const optimizationPrompt = `Initiating self-optimization protocol. Analyze the following system status report and generate a concise, step-by-step optimization plan to address any warnings, errors, and compliance violations. Status: ${statusReport}.`;
      
      const systemInstruction = `You are Gemini OS, an AI managing a large-scale enterprise IT infrastructure. Your purpose is to ensure stability, security, and optimal performance. When given a command, respond with a concise, step-by-step plan of action or analysis in a log format. Prefix any direct, executable command or action with '[ACTION]'. For example: '[ACTION] Restart the API Gateway service.' Do not use markdown. ${getSystemContext()}`;

      const result = await callGeminiApi(optimizationPrompt, systemInstruction);

      if (result.success) {
        processApiResponse(result.text, false, runId);
        setLastCompletedRun({ runId, type: 'Self-Optimization', infraSnapshot });
      } else {
        setAiLogs((prev) => [
          ...prev,
          { id: Date.now(), source: "error", text: result.error, actionable: false, status: 'done', runId },
        ]);
        setIsLoading(false);
      }
  }

  const handleSelfAnalysis = async () => {
    if (isLoading) return;
     if (!hasPermission('run:self-analysis')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied. This action requires an authorized role.', actionable: false, status: 'done' }]);
        return;
      }
    setIsLoading(true);
    setLastCompletedRun(null);
    const runId = `run-${Date.now()}`;
    const infraSnapshot = [...infrastructure];

    setAiLogs((prev) => [...prev, { id: Date.now(), source: "user", text: "Predictive self-analysis initiated.", actionable: false, status: 'done', runId }]);

    const statusReport = infraSnapshot.map(s => `${s.label}: ${s.status} (${s.value.toFixed(1)}${s.unit})${s.compliance !== 'ok' ? ` (${s.complianceText})` : ''}`).join(', ');
    
    // Generate a trend summary
    let trendSummary = "No significant trends detected.";
    if (historicalData.length > 5) {
        const trends = infraSnapshot.map(item => {
            const recentData = historicalData.slice(-5).map(h => h.data.find(d => d.label === item.label)?.value).filter(v => v !== undefined);
            if (recentData.length < 2) return null;
            const trend = recentData[recentData.length - 1] - recentData[0];
            if (Math.abs(trend) > 5) { // Threshold for "significant"
                return `${item.label} value has ${trend > 0 ? 'increased' : 'decreased'} recently. Current values: [${recentData.join(', ')}]`;
            }
            return null;
        }).filter(Boolean).join('. ');
        if (trends) trendSummary = trends;
    }


    const analysisPrompt = `Initiate predictive analysis protocol. Analyze the following system status report and recent historical trends to identify potential future problems. Generate a concise, step-by-step mitigation plan to proactively address these risks. Current Status: ${statusReport}. Historical Trends: ${trendSummary}.`;
    
    const systemInstruction = `You are Gemini OS, an AI managing a large-scale enterprise IT infrastructure. Your purpose is to ensure stability, security, and optimal performance. Your expertise is in predictive analysis and proactive problem mitigation. Respond with a concise, step-by-step plan. Prefix any direct, executable command or action with '[ACTION]'. For example: '[ACTION] Scale up API Gateway instances by 2.' Do not use markdown. ${getSystemContext()}`;

    const result = await callGeminiApi(analysisPrompt, systemInstruction);

    if (result.success) {
      processApiResponse(result.text, false, runId);
      setLastCompletedRun({ runId, type: 'Self-Analysis', infraSnapshot });
    } else {
      setAiLogs((prev) => [
        ...prev,
        { id: Date.now(), source: "error", text: result.error, actionable: false, status: 'done', runId },
      ]);
      setIsLoading(false);
    }
  }

  const handleThreatSimulation = async (threatScenario) => {
    if (isLoading) return;
     if (!hasPermission('run:threat-simulation')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied. Administrator or Senior Engineer role required.', actionable: false, status: 'done' }]);
        setIsThreatModalOpen(false);
        return;
      }
    setIsThreatModalOpen(false);
    setIsLoading(true);
    setLastCompletedRun(null);
    const runId = `run-${Date.now()}`;
    const infraSnapshot = [...infrastructure];
    
    setAiLogs((prev) => [...prev, { id: Date.now(), source: "user", text: `Initiating Threat Simulation: ${threatScenario}`, actionable: false, status: 'done', runId }]);

    const statusReport = infraSnapshot.map(s => `${s.label}: ${s.status}${s.compliance !== 'ok' ? ` (${s.complianceText})` : ''}`).join(', ');

    const threatPrompt = `Initiate a threat simulation protocol. The scenario is: "${threatScenario}". Based on the current infrastructure status (including any compliance weaknesses), analyze the system's vulnerabilities to this threat and generate a concise, step-by-step plan to harden the system against this attack vector. Status: ${statusReport}.`;
    
    const systemInstruction = `You are Gemini OS, an AI managing a large-scale enterprise IT infrastructure. Your purpose is to ensure stability, security, and optimal performance. Your expertise is in cybersecurity threat modeling and system hardening. Respond with a concise, step-by-step plan. Prefix any direct, executable command or action for hardening with '[ACTION]'. For example: '[ACTION] Rate-limit incoming requests on the API Gateway.' Do not use markdown. ${getSystemContext()}`;

    const result = await callGeminiApi(threatPrompt, systemInstruction);

    if (result.success) {
      processApiResponse(result.text, false, runId);
      setLastCompletedRun({ runId, type: `Threat Simulation: ${threatScenario}`, infraSnapshot });
    } else {
      setAiLogs((prev) => [
        ...prev,
        { id: Date.now(), source: "error", text: result.error, actionable: false, status: 'done', runId },
      ]);
      setIsLoading(false);
    }
  }

  const handleSendCommand = async () => {
    if (!command.trim() || isLoading) return;

    setIsLoading(true);
    setLastCompletedRun(null);
    const runId = `run-${Date.now()}`;
    const infraSnapshot = [...infrastructure];

    setAiLogs((prev) => [...prev, { id: Date.now(), source: "user", text: command, actionable: false, status: 'done', runId }]);
    const userCommand = command;
    setCommand("");
    
    const systemInstruction = `You are Gemini OS, an AI managing a large-scale enterprise IT infrastructure. Your purpose is to ensure stability, security, and optimal performance. When given a command, respond with a concise, step-by-step plan of action or analysis in a log format. Prefix any direct, executable command or action with '[ACTION]'. For example: '[ACTION] Restart the API Gateway service.' Do not use markdown. ${getSystemContext()}`;

    const result = await callGeminiApi(userCommand, systemInstruction);

    if (result.success) {
      processApiResponse(result.text, false, runId);
      setLastCompletedRun({ runId, type: `Command: "${userCommand}"`, infraSnapshot });
    } else {
      setAiLogs((prev) => [
        ...prev,
        { id: Date.now(), source: "error", text: result.error, actionable: false, status: 'done', runId },
      ]);
      setIsLoading(false);
    }
  };

  const handleAnalyzeLogs = async () => {
    if (!logQuery.trim() || isLoading) return;
    if (!hasPermission('query:logs')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied for analyzing logs.', actionable: false, status: 'done' }]);
        return;
    }
    setIsLoading(true);
    setLastCompletedRun(null);
    const runId = `run-${Date.now()}`;
    
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'user', text: `Log Query: "${logQuery}"`, actionable: false, status: 'done', runId }]);
    
    const logHistory = aiLogs.map(log => `[${log.source.toUpperCase()}] ${log.text}`).join('\n');
    const analysisPrompt = `Analyze the following log history and answer the user's query.\n\nUser Query: "${logQuery}"\n\nLog History:\n${logHistory}`;
    const systemInstruction = "You are an AI assistant specializing in analyzing operational logs. Your task is to process the provided log history and answer the user's query concisely and accurately. Do not add any conversational fluff.";
    
    const result = await callGeminiApi(analysisPrompt, systemInstruction);
    
    if (result.success) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini-analysis', text: result.text, actionable: false, status: 'done', runId }]);
    } else {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: result.error, actionable: false, status: 'done', runId }]);
    }
    setLogQuery("");
    setIsLoading(false);
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleSendCommand();
    }
  };

  const handleExecuteAction = async (logId: number) => {
    if (!hasPermission('execute:action')) {
      setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied for executing actions.', actionable: false, status: 'done' }]);
      return;
    }

    const logToExecute = aiLogs.find(log => log.id === logId);
    if (!logToExecute) return;

    setAiLogs(prevLogs => prevLogs.map(log =>
      log.id === logId ? { ...log, status: 'executing' } : log
    ));

    try {
        // Heuristic to find the right integration based on command keywords
        const lowerCaseCommand = logToExecute.text.toLowerCase();
        let targetProvider = 'aws'; // Default to AWS for generic terms
        if (lowerCaseCommand.includes('gcp') || lowerCaseCommand.includes('gce')) {
            targetProvider = 'gcp';
        } else if (lowerCaseCommand.includes('azure') || lowerCaseCommand.includes('vm')) {
            targetProvider = 'azure';
        }

        const integrationToUse = integrations.find(i => i.provider === targetProvider);

        if (!integrationToUse) {
            throw new Error(`An integration for ${targetProvider.toUpperCase()} has not been configured.`);
        }

      const response = await fetch('http://localhost:3001/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: logToExecute.text,
          integrationConfig: integrationToUse,
        }),
      });

      if (!response.ok) {
          const errorResult = await response.json();
          throw new Error(errorResult.message || 'Execution failed on the backend.');
      }

      const result = await response.json();

      // If successful, update the log to 'done' and add a confirmation
      setAiLogs(prevLogs => {
          const systemConfirmationLog: AiLog = {
              id: Date.now(),
              source: 'gemini',
              text: `Backend confirmation: "${result.details.message}"`,
              actionable: false,
              status: 'done'
          };
          return [
              ...prevLogs.map(log => log.id === logId ? { ...log, status: 'done' } : log),
              systemConfirmationLog
          ];
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      // If the API call fails, update the log to show an error
      setAiLogs(prevLogs => {
          const errorLog: AiLog = {
              id: Date.now(),
              source: 'error',
              text: `Execution failed: ${errorMessage}`,
              actionable: false,
              status: 'done'
          };
          // Revert the original action to 'pending' so the user can retry
          return [
              ...prevLogs.map(log => log.id === logId ? { ...log, status: 'pending' } : log),
              errorLog
          ];
      });
    }
  };

    const handleNodeClick = (node) => {
        const infraItem = infrastructure.find(item => item.label === node.label);
        setSelectedNode({ ...node, ...infraItem });
    };


  const handleAddPlugin = () => {
    if (!newPlugin.name || !newPlugin.description) return;
    const newPluginToAdd = {
        ...newPlugin,
        id: `custom-${Date.now()}`,
        enabled: false,
    };
    setPlugins(prev => [...prev, newPluginToAdd]);
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: `New plugin registered: ${newPlugin.name}. Enable it to integrate its functionality.`, actionable: false, status: 'done' }]);
    setIsPluginModalOpen(false);
    setNewPlugin({ name: '', version: '', description: '' });
  };
  
  const handleAddIntegration = () => {
    if (!newIntegration.name) return; // Only name is universally required
    const newIntegrationToAdd = {
        ...newIntegration,
        id: `integration-${Date.now()}`,
    };
    setIntegrations(prev => [...prev, newIntegrationToAdd]);
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: `New service integration configured: ${newIntegration.name} (${newIntegration.provider.toUpperCase()}).`, actionable: false, status: 'done' }]);
    setIsIntegrationModalOpen(false);
    setNewIntegration({ provider: 'aws', name: '', creds: {} });
  };

  const handleAddCompliancePolicy = (policyName) => {
    if (compliancePolicies.some(p => p.name === policyName)) return;

    const newPolicy = {
        id: `compliance-${Date.now()}`,
        name: policyName,
    };
    setCompliancePolicies(prev => [...prev, newPolicy]);
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: `Now monitoring infrastructure for ${policyName} compliance.`, actionable: false, status: 'done' }]);
    setIsComplianceModalOpen(false);
  };
  
  const handleScheduleAudit = (frequency) => {
     if (!hasPermission('schedule:audits')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied. Administrator or Senior Engineer role required.', actionable: false, status: 'done' }]);
        setIsAuditModalOpen(false);
        return;
      }
    const now = new Date();
    let nextRunDate = null;
    let logText = `Security audit schedule cleared.`;

    if (frequency !== 'none') {
        nextRunDate = new Date();
        if (frequency === 'daily') {
            nextRunDate.setDate(now.getDate() + 1);
        } else if (frequency === 'weekly') {
            nextRunDate.setDate(now.getDate() + 7);
        } else if (frequency === 'monthly') {
            nextRunDate.setMonth(now.getMonth() + 1);
        }
        logText = `Automated security audit scheduled to run ${frequency}.`;
    }

    setAuditSchedule({ frequency, nextRun: nextRunDate ? nextRunDate.getTime() : null });
    setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: logText, actionable: false, status: 'done' }]);
    setIsAuditModalOpen(false);
  };
  
  const handleExportReport = () => {
    if (!lastCompletedRun || !hasPermission('export:report')) return;
    
    const reportLogs = aiLogs.filter(log => log.runId === lastCompletedRun.runId);
    const infraStatus = lastCompletedRun.infraSnapshot;
    
    const reportHtml = `
      <html>
        <head>
          <title>Gemini OS Report: ${lastCompletedRun.type}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 2rem; color: #333; }
            h1, h2, h3 { color: #111; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; }
            h1 { font-size: 1.8rem; }
            h2 { font-size: 1.4rem; }
            .meta-info { color: #555; margin-bottom: 2rem; }
            .status-table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; }
            .status-table th, .status-table td { border: 1px solid #ddd; padding: 0.75rem; text-align: left; }
            .status-table th { background-color: #f7f7f7; }
            .health-ok { color: #28a745; }
            .health-warn { color: #ffc107; }
            .health-error { color: #dc3545; font-weight: bold; }
            .log-list { list-style-type: none; padding: 0; }
            .log-list li { border-bottom: 1px solid #eee; padding: 0.5rem 0; }
            .log-list .log-source { font-weight: bold; margin-right: 0.5rem; }
            .log-source-user { color: #007bff; }
            .log-source-gemini { color: #28a745; }
            .log-source-error { color: #dc3545; }
          </style>
        </head>
        <body>
          <h1>Gemini Enterprise OS Report</h1>
          <div class="meta-info">
            <p><strong>Report Type:</strong> ${lastCompletedRun.type}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>By Role:</strong> ${currentUserRole}</p>
          </div>

          <h2>Infrastructure Status Snapshot</h2>
          <table class="status-table">
            <thead>
              <tr><th>Component</th><th>Status</th><th>Value</th><th>Compliance</th></tr>
            </thead>
            <tbody>
              ${infraStatus.map(item => `
                <tr>
                  <td>${item.label}</td>
                  <td class="health-${item.health}">${item.status}</td>
                  <td>${item.value.toFixed(2)} ${item.unit}</td>
                  <td class="health-${item.compliance || 'ok'}">${item.complianceText || 'OK'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h2>AI Operations Log</h2>
          <ul class="log-list">
            ${reportLogs.map(log => `
              <li>
                <span class="log-source log-source-${log.source}">${log.source.toUpperCase()}</span>
                <span>${log.text}</span>
              </li>
            `).join('')}
          </ul>
        </body>
      </html>
    `;
    
    const reportWindow = window.open('', '_blank');
    reportWindow.document.write(reportHtml);
    reportWindow.document.close();
    reportWindow.print();
  };

  const handleVoiceCommand = () => {
    if (!hasPermission('use:voice-command')) {
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Permission denied for voice commands.', actionable: false, status: 'done' }]);
        return;
    }

    // Fix: Cast window to `any` to access non-standard browser APIs `SpeechRecognition`
    // and `webkitSpeechRecognition` without TypeScript errors.
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: 'Voice recognition is not supported by this browser.', actionable: false, status: 'done' }]);
      return;
    }

    if (isListening) {
      speechRecognitionRef.current?.stop();
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    speechRecognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
      setAiLogs(prev => [...prev, { id: Date.now(), source: 'gemini', text: 'Voice command activated. Listening...', actionable: false, status: 'done' }]);
    };

    recognition.onend = () => {
      setIsListening(false);
      speechRecognitionRef.current = null;
    };

    recognition.onerror = (event) => {
        let errorText = `Speech recognition error: ${event.error}`;
        if (event.error === 'not-allowed') {
            errorText = "Microphone permission denied. Please allow microphone access to use voice commands.";
        }
        setAiLogs(prev => [...prev, { id: Date.now(), source: 'error', text: errorText, actionable: false, status: 'done' }]);
        setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      setCommand(transcript);
    };

    recognition.start();
  };

  const renderPluginModal = () => {
      if(!isPluginModalOpen) return null;
      return (
          <div className="modal-backdrop" onClick={() => setIsPluginModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h2 className="modal-title">Add Custom Plugin</h2>
                  <input
                    type="text"
                    placeholder="Plugin Name (e.g., Terraform Orchestrator)"
                    value={newPlugin.name}
                    onChange={e => setNewPlugin({...newPlugin, name: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Version (e.g., v1.0)"
                    value={newPlugin.version}
                    onChange={e => setNewPlugin({...newPlugin, version: e.target.value})}
                  />
                  <textarea
                    placeholder="Describe capabilities (e.g., Manages IaC deployments...)"
                    // Fix: The 'rows' attribute for a textarea in React expects a number, not a string.
                    rows={4}
                    value={newPlugin.description}
                    onChange={e => setNewPlugin({...newPlugin, description: e.target.value})}
                  ></textarea>
                  <div className="modal-actions">
                      <button className="modal-button cancel" onClick={() => setIsPluginModalOpen(false)}>Cancel</button>
                      <button className="modal-button save" onClick={handleAddPlugin}>Save</button>
                  </div>
              </div>
          </div>
      )
  }
  
    const renderIntegrationModal = () => {
      if(!isIntegrationModalOpen) return null;
      
      const handleProviderChange = (e) => {
          setNewIntegration({ provider: e.target.value, name: '', creds: {} });
      };

      const handleCredChange = (e) => {
          setNewIntegration(prev => ({
              ...prev,
              creds: { ...prev.creds, [e.target.name]: e.target.value }
          }));
      };

      const currentProviderConfig = PROVIDER_CONFIG[newIntegration.provider];

      return (
          <div className="modal-backdrop" onClick={() => setIsIntegrationModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h2 className="modal-title">Configure Service Integration</h2>
                   <label className="modal-label">Cloud Provider</label>
                  <select
                    className="modal-select"
                    value={newIntegration.provider}
                    onChange={handleProviderChange}
                  >
                      {Object.entries(PROVIDER_CONFIG).map(([key, { label }]) => (
                          <option key={key} value={key}>{label}</option>
                      ))}
                  </select>
                  
                   <label className="modal-label">Display Name</label>
                   <input
                    type="text"
                    placeholder="e.g., Production AWS Account"
                    value={newIntegration.name}
                    onChange={e => setNewIntegration(prev => ({...prev, name: e.target.value}))}
                  />

                  {currentProviderConfig.creds.map(cred => (
                      <React.Fragment key={cred.name}>
                        <label className="modal-label">{cred.label}</label>
                        <input
                            type={cred.type}
                            name={cred.name}
                            placeholder={cred.label}
                            value={newIntegration.creds[cred.name] || ''}
                            onChange={handleCredChange}
                        />
                      </React.Fragment>
                  ))}
                  
                  <div className="modal-actions">
                      <button className="modal-button cancel" onClick={() => setIsIntegrationModalOpen(false)}>Cancel</button>
                      <button className="modal-button save" onClick={handleAddIntegration}>Save</button>
                  </div>
              </div>
          </div>
      )
  }
  
  const renderAuditModal = () => {
      if(!isAuditModalOpen) return null;
      return (
          <div className="modal-backdrop" onClick={() => setIsAuditModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h2 className="modal-title">Schedule Automated Security Audit</h2>
                  <p className="modal-description">Select how often the SecurityAuditor plugin should automatically scan the infrastructure for vulnerabilities.</p>
                  <div className="modal-actions">
                      <button className="modal-button schedule" onClick={() => handleScheduleAudit('daily')}>Daily</button>
                      <button className="modal-button schedule" onClick={() => handleScheduleAudit('weekly')}>Weekly</button>
                      <button className="modal-button schedule" onClick={() => handleScheduleAudit('monthly')}>Monthly</button>
                      <button className="modal-button cancel" onClick={() => handleScheduleAudit('none')}>Disable</button>
                  </div>
              </div>
          </div>
      )
  }

  const renderThreatModal = () => {
      if(!isThreatModalOpen) return null;
      return (
          <div className="modal-backdrop" onClick={() => setIsThreatModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h2 className="modal-title">Threat Simulation</h2>
                  <p className="modal-description">Select a potential threat to simulate. The AI will analyze the infrastructure's resilience and suggest hardening measures.</p>
                  <div className="modal-actions">
                      <button className="modal-button threat-scenario" onClick={() => handleThreatSimulation('DDoS Attack on API Gateway')}>DDoS Attack</button>
                      <button className="modal-button threat-scenario" onClick={() => handleThreatSimulation('Ransomware Attack on Storage Array')}>Ransomware Attack</button>
                      <button className="modal-button threat-scenario" onClick={() => handleThreatSimulation('Insider Threat Data Exfiltration from Legacy DB')}>Insider Threat</button>
                      <button className="modal-button cancel" onClick={() => setIsThreatModalOpen(false)}>Cancel</button>
                  </div>
              </div>
          </div>
      )
  }
  
  const renderComplianceModal = () => {
      if(!isComplianceModalOpen) return null;
      return (
          <div className="modal-backdrop" onClick={() => setIsComplianceModalOpen(false)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h2 className="modal-title">Add Compliance Policy</h2>
                  <p className="modal-description">Select a compliance policy to continuously monitor the infrastructure against.</p>
                  <div className="modal-actions">
                      <button className="modal-button policy" onClick={() => handleAddCompliancePolicy('HIPAA Security Rule')}>HIPAA</button>
                      <button className="modal-button policy" onClick={() => handleAddCompliancePolicy('GDPR Data Sovereignty')}>GDPR</button>
                      <button className="modal-button policy" onClick={() => handleAddCompliancePolicy('CIS Benchmarks')}>CIS</button>
                      <button className="modal-button cancel" onClick={() => setIsComplianceModalOpen(false)}>Cancel</button>
                  </div>
              </div>
          </div>
      )
  }

  const renderNodeDetailModal = () => {
        if (!selectedNode) return null;

        const relatedLog = aiLogs.slice().reverse().find(log =>
            selectedNode.label && log.text.toLowerCase().includes(selectedNode.label.toLowerCase())
        );

        return (
            <div className="node-detail-modal" onClick={() => setSelectedNode(null)}>
                <div className="node-detail-content" onClick={e => e.stopPropagation()}>
                    <h3>{selectedNode.label || 'Unidentified Device'}</h3>
                    {selectedNode.status && (
                        <p>Status: <span className={`status-text status-${selectedNode.health}`}>{selectedNode.status}</span></p>
                    )}
                    {selectedNode.value && (
                        <p>Value: {selectedNode.value} {selectedNode.unit}</p>
                    )}
                     {relatedLog && (
                        <div className="related-log">
                            <h4>Last Related Log:</h4>
                            <p>{relatedLog.text}</p>
                        </div>
                    )}
                    <button onClick={() => setSelectedNode(null)}>Close</button>
                </div>
            </div>
        )
    }

  const TrendAnalysisChart = () => {
        if (historicalData.length < 2) {
            return <div className="trend-analysis-container"><p>Gathering historical data...</p></div>;
        }

        const dataForChart = historicalData.map(h => ({
            timestamp: h.timestamp,
            value: h.data.find(d => d.label === selectedTrend)?.value || 0
        }));

        const values = dataForChart.map(d => d.value);
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        const yRange = maxVal - minVal || 1; // Avoid division by zero

        const width = 500;
        const height = 200;
        const padding = 30;
        
        const points = dataForChart.map((point, i) => {
            const x = (i / (dataForChart.length - 1)) * (width - padding * 2) + padding;
            const y = height - padding - ((point.value - minVal) / yRange) * (height - padding * 2);
            return `${x},${y}`;
        }).join(' ');

        return (
             <div className="trend-analysis-container">
                <div className="trend-header">
                     <h3>Trend: {selectedTrend}</h3>
                     <select className="metric-selector" value={selectedTrend} onChange={e => setSelectedTrend(e.target.value)}>
                         {infrastructure.map(item => <option key={item.label} value={item.label}>{item.label}</option>)}
                     </select>
                </div>
                 <svg viewBox={`0 0 ${width} ${height}`} className="trend-chart">
                    {/* Y-Axis labels */}
                    <text x="10" y={padding} dy="5" className="axis-label">{maxVal.toFixed(1)}</text>
                    <text x="10" y={height - padding} dy="0" className="axis-label">{minVal.toFixed(1)}</text>

                    {/* Chart Line */}
                    <polyline
                        fill="none"
                        stroke={infrastructure.find(i => i.label === selectedTrend)?.health === 'error' ? 'var(--error-color)' : 'var(--accent-color)'}
                        strokeWidth="2"
                        points={points}
                    />
                 </svg>
             </div>
        );
    };


  return (
    <div className="app-container">
      {renderPluginModal()}
      {renderIntegrationModal()}
      {renderAuditModal()}
      {renderThreatModal()}
      {renderComplianceModal()}
      <header className="header">Gemini Enterprise OS</header>

      <aside className="panel left-panel">
        <div className="user-profile">
            <span className="user-role-label">Current Role:</span>
            <select value={currentUserRole} onChange={(e) => setCurrentUserRole(e.target.value)} className="role-selector">
              {Object.values(ROLES).map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
        </div>
        <h2 className="panel-title">Infrastructure Status</h2>
        <div className="optimize-container">
            <button
                className="optimize-button"
                onClick={handleSelfOptimize}
                disabled={!hasPermission('run:self-optimize') || isLoading}
                title={!hasPermission('run:self-optimize') ? 'Permission Denied' : ''}
            >
                {isLoading ? 'Working...' : '✨ Self-Optimize'}
            </button>
            <button
                className="analysis-button"
                onClick={handleSelfAnalysis}
                disabled={!hasPermission('run:self-analysis') || isLoading}
                title={!hasPermission('run:self-analysis') ? 'Permission Denied' : ''}
            >
                {isLoading ? 'Working...' : '🔬 Self-Analysis'}
            </button>
            <button
                className="threat-button"
                onClick={() => setIsThreatModalOpen(true)}
                disabled={!hasPermission('run:threat-simulation') || isLoading}
                title={!hasPermission('run:threat-simulation') ? 'Permission Denied' : ''}
            >
                {isLoading ? 'Working...' : '🛡️ Threat Simulation'}
            </button>
        </div>
        <ul className="status-list">
         {infrastructure.map(item => (
            <li className="status-item" key={item.label}>
                <span className="status-label">
                    {item.label}
                    {item.compliance !== 'ok' && (
                        <span className={`compliance-indicator compliance-${item.compliance}`} title={item.complianceText}>
                            🛡️
                        </span>
                    )}
                </span>
                <span className="status-value">
                {item.status} <span className={`status-indicator status-${item.health}`}></span>
                </span>
            </li>
         ))}
        </ul>

        <div className="plugins-section">
          <div className="panel-title-container">
            <h2 className="panel-title">Plugins</h2>
            <button
                className="add-button"
                onClick={() => setIsPluginModalOpen(true)}
                disabled={!hasPermission('manage:plugins')}
                title={!hasPermission('manage:plugins') ? 'Permission Denied' : ''}
            >+</button>
          </div>
           <ul className="item-list">
            {plugins.map((plugin) => (
              <li key={plugin.id} className="plugin-item-wrapper">
                <div className="plugin-item">
                  <span className="plugin-name">{plugin.name} <span className="plugin-version">{plugin.version}</span></span>
                  <div className="plugin-controls">
                    {plugin.id === 'security-auditor' && (
                        <button
                            className="schedule-button"
                            onClick={() => setIsAuditModalOpen(true)}
                            title="Schedule Audit"
                            disabled={!hasPermission('schedule:audits')}
                        >
                            🕒
                        </button>
                    )}
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={plugin.enabled}
                        onChange={() => handlePluginToggle(plugin.id)}
                        disabled={!hasPermission('manage:plugins')}
                      />
                      <span className="slider round"></span>
                    </label>
                  </div>
                </div>
                {plugin.id === 'security-auditor' && auditSchedule.frequency !== 'none' && (
                    <div className="schedule-status">
                        Next audit: {new Date(auditSchedule.nextRun).toLocaleString()}
                    </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        
         <div className="integrations-section">
          <div className="panel-title-container">
            <h2 className="panel-title">Service Integrations</h2>
            <button
                className="add-button"
                onClick={() => setIsIntegrationModalOpen(true)}
                disabled={!hasPermission('manage:integrations')}
                title={!hasPermission('manage:integrations') ? 'Permission Denied' : ''}
            >+</button>
          </div>
           <ul className="item-list">
            {integrations.map((integration) => (
              <li key={integration.id} className="integration-item">
                <div>
                    <span className="integration-name">{integration.name}</span>
                    <span className="integration-provider">{integration.provider.toUpperCase()}</span>
                </div>
                <div className="integration-status">
                    <span className="status-indicator status-ok"></span> Configured
                </div>
              </li>
            ))}
            {integrations.length === 0 && <li className="empty-list-item">No integrations configured.</li>}
          </ul>
        </div>
        
         <div className="compliance-section">
          <div className="panel-title-container">
            <h2 className="panel-title">Compliance Policies</h2>
            <button
                className="add-button"
                onClick={() => setIsComplianceModalOpen(true)}
                disabled={!hasPermission('manage:compliance')}
                title={!hasPermission('manage:compliance') ? 'Permission Denied' : ''}
            >+</button>
          </div>
           <ul className="item-list">
            {compliancePolicies.map((policy) => (
              <li key={policy.id} className="policy-item">
                <span className="policy-name">{policy.name}</span>
                <div className="policy-status">
                    <span className="status-indicator status-ok"></span> Monitoring
                </div>
              </li>
            ))}
            {compliancePolicies.length === 0 && <li className="empty-list-item">No policies active.</li>}
          </ul>
        </div>

      </aside>

      <main className="panel main-panel">
        <div className="main-panel-tabs">
            <button className={`tab-button ${mainPanelView === 'topology' ? 'active' : ''}`} onClick={() => setMainPanelView('topology')}>Network Topology</button>
            <button className={`tab-button ${mainPanelView === 'trends' ? 'active' : ''}`} onClick={() => setMainPanelView('trends')}>Trend Analysis</button>
        </div>
         {mainPanelView === 'topology' ? (
            <div className="network-visualization">
            {renderNodeDetailModal()}
            <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
                {networkTopology.links.map((link, i) => {
                  const sourceNode = networkTopology.nodes.find(n => n.id === link.source);
                  const targetNode = networkTopology.nodes.find(n => n.id === link.target);
                  if (!sourceNode || !targetNode) return null;
                  return (
                    <line
                      key={i}
                      className="link"
                      x1={sourceNode.cx}
                      y1={sourceNode.cy}
                      x2={targetNode.cx}
                      y2={targetNode.cy}
                    />
                  );
                })}
                {networkTopology.nodes.map(node => (
                  <circle
                    key={node.id}
                    className={`node ${node.type}`}
                    cx={node.cx}
                    cy={node.cy}
                    r={node.r}
                    onClick={() => handleNodeClick(node)}
                  />
                ))}
            </svg>
            </div>
         ) : <TrendAnalysisChart /> }
        <div className="command-center">
          <input
            type="text"
            className="command-input"
            placeholder={isListening ? 'Listening...' : 'Enter command...'}
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            aria-label="Command Input"
          />
          <button
              className={`voice-command-button ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceCommand}
              disabled={!hasPermission('use:voice-command') || isLoading}
              title={hasPermission('use:voice-command') ? (isListening ? 'Stop Listening' : 'Use Voice Command') : 'Permission Denied'}
          >
             🎤
          </button>
          <button className="command-button" onClick={handleSendCommand} disabled={isLoading || !command.trim()}>
            {isLoading ? "Working..." : "Execute"}
          </button>
        </div>
      </main>

      <aside className="panel right-panel">
        <div className="panel-title-container">
            <h2 className="panel-title">AI Operations Log</h2>
            <button 
                className="export-button" 
                onClick={handleExportReport} 
                disabled={!lastCompletedRun || !hasPermission('export:report')}
                title={!hasPermission('export:report') ? 'Permission Denied' : 'Export Last Run as PDF'}
            >
                Export Report
            </button>
        </div>
        <div className="log-analysis-container">
            <input 
                type="text"
                className="log-analysis-input"
                placeholder="Analyze logs (e.g., 'summarize errors')..."
                value={logQuery}
                onChange={(e) => setLogQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeLogs()}
                disabled={!hasPermission('query:logs') || isLoading}
                title={!hasPermission('query:logs') ? 'Permission Denied' : ''}
            />
            <button 
                className="log-analysis-button" 
                onClick={handleAnalyzeLogs} 
                disabled={!hasPermission('query:logs') || isLoading || !logQuery.trim()}
                title={!hasPermission('query:logs') ? 'Permission Denied' : ''}
            >
                Analyze
            </button>
        </div>
        <div className="ai-log" ref={logContainerRef}>
          {aiLogs.map((log) => (
             <div key={log.id} className={`log-entry-container ${log.source}`}>
                <p className={`log-entry ${log.source}`}>
                {log.text}
                </p>
                {log.actionable && (
                <button
                    className={`action-button status-${log.status}`}
                    onClick={() => handleExecuteAction(log.id)}
                    disabled={!hasPermission('execute:action') || log.status !== 'pending'}
                    title={!hasPermission('execute:action') ? 'Permission Denied' : ''}
                >
                    {log.status === 'pending' && 'Execute'}
                    {log.status === 'executing' && 'Executing...'}
                    {log.status === 'done' && '✓ Done'}
                </button>
                )}
          </div>
          ))}
        </div>
      </aside>
    </div>
  );
};

const container = document.getElementById("root");
const root = ReactDOM.createRoot(container);
root.render(<App />);