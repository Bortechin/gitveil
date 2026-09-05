import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

// OpenAI API Key: sk-... (excluding sk-ant- for Anthropic)
const OPENAI_KEY_REGEX = /\b(sk-(?!ant-)(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,})\b/g;

export const openAiRule: ScanRule = {
  id: "openai-api-key",
  name: "OpenAI API Key",
  category: "secret",
  severity: "high",
  description: "Detected an OpenAI API secret key.",
  whyItMatters:
    "An exposed OpenAI key allows unauthorized parties to make AI requests that bill directly to your organization or account.",
  remediation:
    "Revoke the compromised API key from the OpenAI Platform dashboard (Settings -> API Keys) and rotate all environments using it.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      OPENAI_KEY_REGEX.lastIndex = 0;
      while ((match = OPENAI_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "openai-api-key",
          ruleName: "OpenAI API Key",
          category: "secret",
          severity: "high",
          message: "OpenAI API key detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: openAiRule.description,
          remediation: openAiRule.remediation
        });
      }
    });
    return candidates;
  }
};

// Anthropic API Key: sk-ant-api...
const ANTHROPIC_KEY_REGEX = /\b(sk-ant-api[0-9]{2}-[A-Za-z0-9_-]{80,})\b/g;

export const anthropicRule: ScanRule = {
  id: "anthropic-api-key",
  name: "Anthropic API Key",
  category: "secret",
  severity: "high",
  description: "Detected an Anthropic Claude API key.",
  whyItMatters:
    "Allows direct API queries to Anthropic models billed to your Anthropic console account.",
  remediation:
    "Revoke the key in the Anthropic Console under API Keys and regenerate.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      ANTHROPIC_KEY_REGEX.lastIndex = 0;
      while ((match = ANTHROPIC_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "anthropic-api-key",
          ruleName: "Anthropic API Key",
          category: "secret",
          severity: "high",
          message: "Anthropic API key detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: anthropicRule.description,
          remediation: anthropicRule.remediation
        });
      }
    });
    return candidates;
  }
};

// Slack Token: xox[baprs]-...
const SLACK_TOKEN_REGEX = /\b(xox[baprs]-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*)\b/g;

export const slackTokenRule: ScanRule = {
  id: "slack-token",
  name: "Slack Token",
  category: "token",
  severity: "high",
  description: "Detected a Slack Bot, App, or User API token.",
  whyItMatters:
    "Grants access to internal workspace channels, user identities, messages, and administrative operations depending on assigned scopes.",
  remediation:
    "Revoke the token from the Slack API app management console.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      SLACK_TOKEN_REGEX.lastIndex = 0;
      while ((match = SLACK_TOKEN_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "slack-token",
          ruleName: "Slack Token",
          category: "token",
          severity: "high",
          message: "Slack API token detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: slackTokenRule.description,
          remediation: slackTokenRule.remediation
        });
      }
    });
    return candidates;
  }
};

// Stripe Secret Key: sk_live_... or rk_live_...
const STRIPE_SECRET_KEY_REGEX = /\b((?:sk|rk)_live_[0-9a-zA-Z]{24,})\b/g;

export const stripeKeyRule: ScanRule = {
  id: "stripe-secret-key",
  name: "Stripe Live Secret Key",
  category: "secret",
  severity: "critical",
  description: "Detected a live Stripe secret or restricted API key.",
  whyItMatters:
    "Live Stripe keys allow executing charges, refunds, customer balance transfers, and retrieving customer banking data.",
  remediation:
    "Roll the compromised secret key immediately in the Stripe Dashboard (Developers -> API Keys). Audit recent transactions for fraud.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      STRIPE_SECRET_KEY_REGEX.lastIndex = 0;
      while ((match = STRIPE_SECRET_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "stripe-secret-key",
          ruleName: "Stripe Live Secret Key",
          category: "secret",
          severity: "critical",
          message: "Stripe live secret key detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: stripeKeyRule.description,
          remediation: stripeKeyRule.remediation
        });
      }
    });
    return candidates;
  }
};

// Google Cloud / Firebase API Key: AIza...
const GOOGLE_API_KEY_REGEX = /\b(AIza[0-9A-Za-z_-]{35,40})\b/g;

export const googleApiKeyRule: ScanRule = {
  id: "google-api-key",
  name: "Google API Key",
  category: "secret",
  severity: "high",
  description: "Detected a Google Cloud or Firebase API key.",
  whyItMatters:
    "Allows API requests to Google Cloud APIs, Maps, Firebase, or Vertex AI projects tied to the API key.",
  remediation:
    "Restrict or regenerate the key in the Google Cloud Console (APIs & Services -> Credentials).",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      GOOGLE_API_KEY_REGEX.lastIndex = 0;
      while ((match = GOOGLE_API_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "google-api-key",
          ruleName: "Google API Key",
          category: "secret",
          severity: "high",
          message: "Google API key detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: googleApiKeyRule.description,
          remediation: googleApiKeyRule.remediation
        });
      }
    });
    return candidates;
  }
};

// JSON Web Token (JWT)
const JWT_REGEX = /\b(eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g;

export const jwtTokenRule: ScanRule = {
  id: "jwt-token",
  name: "JSON Web Token",
  category: "token",
  severity: "medium",
  description: "Detected a JSON Web Token (JWT) in source code or configuration.",
  whyItMatters:
    "Hardcoded JWTs may contain user claims, sensitive session tokens, or unexpired authorization grants.",
  remediation:
    "Remove hardcoded JWTs. Generate tokens dynamically via authentication endpoints using asymmetric verification.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      JWT_REGEX.lastIndex = 0;
      while ((match = JWT_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "jwt-token",
          ruleName: "JSON Web Token",
          category: "token",
          severity: "medium",
          message: "Hardcoded JSON Web Token detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: jwtTokenRule.description,
          remediation: jwtTokenRule.remediation
        });
      }
    });
    return candidates;
  }
};

// Generic Bearer Token
const BEARER_TOKEN_REGEX = /\bBearer\s+([A-Za-z0-9_\-\.]{24,})\b/gi;

export const genericBearerTokenRule: ScanRule = {
  id: "generic-bearer-token",
  name: "Generic Bearer Token",
  category: "token",
  severity: "high",
  description: "Detected a hardcoded HTTP Bearer authorization token.",
  whyItMatters:
    "Exposing bearer tokens grants direct authenticated API access without requiring password authentication.",
  remediation:
    "Inject tokens via secure environment variables or vault clients at runtime.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      BEARER_TOKEN_REGEX.lastIndex = 0;
      while ((match = BEARER_TOKEN_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "generic-bearer-token",
          ruleName: "Generic Bearer Token",
          category: "token",
          severity: "high",
          message: "Hardcoded Bearer authentication token detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: genericBearerTokenRule.description,
          remediation: genericBearerTokenRule.remediation
        });
      }
    });
    return candidates;
  }
};
