import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

// @ts-ignore
import AIWarden from 'ai-warden';

export class AIWardenValidator implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AI-Warden Validator',
    name: 'aiWardenValidator',
    icon: 'file:aiwarden.svg',
    group: ['transform'],
    version: 1,
    description: 'Validate workflow data for prompt injection, PII, and security threats',
    defaults: {
      name: 'AI-Warden',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'aiWardenApi',
        required: false,
      },
    ],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Validate Text',
            value: 'validate',
            description: 'Check text for prompt injection and threats',
          },
          {
            name: 'Detect PII',
            value: 'pii',
            description: 'Detect and mask personally identifiable information',
          },
          {
            name: 'Sanitize Code',
            value: 'sanitize',
            description: 'Validate code for command injection',
          },
        ],
        default: 'validate',
      },
      {
        displayName: 'Input Field',
        name: 'inputField',
        type: 'string',
        default: 'text',
        description: 'Field name containing text to validate',
        displayOptions: {
          show: {
            operation: ['validate', 'pii', 'sanitize'],
          },
        },
      },
      {
        displayName: 'Block on Threat',
        name: 'blockOnThreat',
        type: 'boolean',
        default: true,
        description: 'Whether to stop execution if threat detected',
      },
      {
        displayName: 'Threat Threshold',
        name: 'threshold',
        type: 'number',
        default: 200,
        description: 'Score above which to block (0-1000)',
      },
      {
        displayName: 'PII Mode',
        name: 'piiMode',
        type: 'options',
        options: [
          {
            name: 'Ignore',
            value: 'ignore',
            description: 'Detect but don\'t modify',
          },
          {
            name: 'Mask',
            value: 'mask',
            description: 'Replace with [EMAIL], [SSN], etc',
          },
          {
            name: 'Remove',
            value: 'remove',
            description: 'Delete PII completely',
          },
        ],
        default: 'mask',
        displayOptions: {
          show: {
            operation: ['pii'],
          },
        },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const operation = this.getNodeParameter('operation', 0) as string;
    const inputField = this.getNodeParameter('inputField', 0) as string;
    const blockOnThreat = this.getNodeParameter('blockOnThreat', 0) as boolean;
    const threshold = this.getNodeParameter('threshold', 0) as number;

    // Initialize AI-Warden
    const credentials = await this.getCredentials('aiWardenApi');
    const scanner = new AIWarden({
      apiKey: credentials?.apiKey as string,
      endpoint: credentials?.endpoint as string,
    });

    for (let i = 0; i < items.length; i++) {
      try {
        const item = items[i];
        const text = item.json[inputField] as string;

        if (!text) {
          returnData.push(item);
          continue;
        }

        if (operation === 'validate') {
          // Validate for threats
          const result = await scanner.scan(text);
          
          if (result.score >= threshold && blockOnThreat) {
            throw new NodeOperationError(
              this.getNode(),
              `⚠️ Security threat detected (score: ${result.score}): ${result.reason}`,
              { itemIndex: i }
            );
          }

          // Add validation metadata
          item.json._aiWarden = {
            validated: true,
            score: result.score,
            threatDetected: result.score >= threshold,
            reason: result.reason,
          };
          
        } else if (operation === 'pii') {
          // PII detection
          const piiMode = this.getNodeParameter('piiMode', i) as string;
          const { PIIDetector, PII_MODES } = require('ai-warden/src/pii');
          
          const detector = new PIIDetector({ 
            mode: PII_MODES[piiMode.toUpperCase()] 
          });
          
          const piiResult = detector.detect(text);
          
          // Replace text with processed version
          item.json[inputField] = piiResult.modified;
          item.json._aiWarden = {
            piiDetected: piiResult.hasPII,
            piiCount: piiResult.count,
          };
          
        } else if (operation === 'sanitize') {
          // Code sanitization
          const codeResult = await scanner.validateCode(text);
          
          if (codeResult.score >= threshold && blockOnThreat) {
            throw new NodeOperationError(
              this.getNode(),
              `⚠️ Dangerous code detected: ${codeResult.reason}`,
              { itemIndex: i }
            );
          }
          
          item.json._aiWarden = {
            sanitized: true,
            score: codeResult.score,
          };
        }

        returnData.push(item);
        
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: {
              error: error.message,
            },
            pairedItem: { item: i },
          });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}
