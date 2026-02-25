import {
  IAuthenticateGeneric,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class AIWardenApi implements ICredentialType {
  name = 'aiWardenApi';
  displayName = 'AI-Warden API';
  documentationUrl = 'https://ai-warden.io/docs';
  
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      required: true,
      description: 'Your AI-Warden API key from https://ai-warden.io/signup',
    },
    {
      displayName: 'API Endpoint',
      name: 'endpoint',
      type: 'string',
      default: 'https://api.ai-warden.io/v1',
      description: 'API endpoint (leave default unless using self-hosted)',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        'Authorization': '={{$credentials.apiKey}}',
        'Content-Type': 'application/json',
      },
    },
  };
}
