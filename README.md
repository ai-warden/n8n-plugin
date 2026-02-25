# AI-Warden Security Plugin for n8n 🛡️

**Multi-layer security defense for n8n workflows**

Protect your n8n workflows from:
- ✅ Prompt injection attacks (AI nodes)
- ✅ Command injection (Code nodes)
- ✅ Data leakage (PII in workflows)
- ✅ Webhook poisoning
- ✅ SSRF attacks

## 🚀 Quick Start

### Installation

```bash
# Via n8n community nodes (coming soon)
n8n install @ai-warden/n8n

# Or manual installation
cd ~/.n8n/custom
npm install @ai-warden/n8n
```

### Setup

1. **Get API Key** (free tier available):
   - Sign up at https://ai-warden.io/signup
   - Copy your API key

2. **Add Credential in n8n**:
   - Go to Credentials → New
   - Select "AI-Warden API"
   - Paste API key

3. **Add Validator Node**:
   - Drag "AI-Warden Validator" into workflow
   - Place BEFORE risky nodes (AI nodes, Code nodes, HTTP nodes)
   - Configure validation rules

## 🛡️ Protection Modes

### 1. Validate Text (Prompt Injection)

Scans text for hidden prompts before AI nodes:

```
[Webhook] → [AI-Warden Validator] → [OpenAI Node]
```

**Blocks:**
- Hidden system instructions
- Role manipulation
- Jailbreak attempts

### 2. Detect PII

Masks sensitive data before external API calls:

```
[Database] → [AI-Warden: PII Mode] → [Send Email]
```

**Detects & Masks:**
- Emails → `[EMAIL]`
- SSN → `[SSN]`
- Credit Cards → `[CREDIT_CARD]`
- 9 PII types total

### 3. Sanitize Code

Validates code before Code nodes:

```
[HTTP Request] → [AI-Warden: Sanitize] → [Code Node]
```

**Blocks:**
- Command injection (`rm -rf /`)
- Path traversal (`../../etc/passwd`)
- Network attacks

## 📖 Usage Examples

### Example 1: Protect AI Chatbot

```
Workflow:
┌─────────────┐
│  Webhook    │ User message
└──────┬──────┘
       │
┌──────▼────────┐
│ AI-Warden     │ Validate for injection
│ (validate)    │
└──────┬────────┘
       │
┌──────▼────────┐
│ OpenAI GPT-4  │ Safe to use
└──────┬────────┘
       │
┌──────▼────────┐
│ Respond       │
└───────────────┘
```

**Settings:**
- Operation: Validate Text
- Input Field: `message`
- Block on Threat: ✅
- Threshold: 200

### Example 2: PII Protection

```
Workflow:
┌─────────────┐
│ Get Users   │ From database
└──────┬──────┘
       │
┌──────▼────────┐
│ AI-Warden     │ Mask PII
│ (PII mode)    │
└──────┬────────┘
       │
┌──────▼────────┐
│ Log to Slack  │ No PII leaked
└───────────────┘
```

**Settings:**
- Operation: Detect PII
- Input Field: `userData`
- PII Mode: Mask
- Block on Threat: ❌

### Example 3: Code Execution Safety

```
Workflow:
┌─────────────┐
│ HTTP Request│ User-provided script
└──────┬──────┘
       │
┌──────▼────────┐
│ AI-Warden     │ Check for injection
│ (sanitize)    │
└──────┬────────┘
       │
┌──────▼────────┐
│ Code Node     │ Safe execution
└───────────────┘
```

**Settings:**
- Operation: Sanitize Code
- Input Field: `script`
- Block on Threat: ✅
- Threshold: 150

## ⚙️ Configuration

### Node Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| Operation | Select | validate | validate / pii / sanitize |
| Input Field | String | text | Field name to validate |
| Block on Threat | Boolean | true | Stop execution on threat |
| Threshold | Number | 200 | Block score (0-1000) |
| PII Mode | Select | mask | ignore / mask / remove |

### Credential Fields

| Field | Required | Description |
|-------|----------|-------------|
| API Key | Yes | From https://ai-warden.io/signup |
| API Endpoint | No | Default: https://api.ai-warden.io/v1 |

## 🔒 Security Layers

**6-Layer Cascade Protection:**

1. **Webhooks** - Validate incoming webhook payloads
2. **Node Input** - Scan all node inputs
3. **Code Execution** - Sanitize before Code nodes
4. **AI Nodes** - Prompt injection protection
5. **Output** - Filter sensitive responses
6. **PII** - Detect & mask personal data

## 📊 Pricing

| Plan | Validations/Month | Price |
|------|-------------------|-------|
| Free | 1,000 | €0 |
| Starter | 50,000 | €19 |
| Growth | 500,000 | €89 |

[Sign up free](https://ai-warden.io/signup)

## 🐛 Troubleshooting

### "API Key Required" Error

**Solution:**
1. Add AI-Warden API credential
2. Link credential to node
3. Restart workflow

### High Latency

**Solution:**
- Use validation only on critical paths
- Increase threshold for less strict validation
- Enable caching (automatic)

### False Positives

**Solution:**
- Adjust threshold (higher = more permissive)
- Use PII mode "ignore" for detection without blocking
- Report at support@ai-warden.io

## 📝 License

MIT License - See [LICENSE](LICENSE)

## 🙏 Credits

Built by [AI-Warden Security](https://ai-warden.io)

Powered by [ai-warden](https://www.npmjs.com/package/ai-warden) core package

---

**Ready to protect your workflows?**

[Get Started Free](https://ai-warden.io/signup) • [Documentation](https://ai-warden.io/docs) • [GitHub](https://github.com/ai-warden/n8n-plugin)
