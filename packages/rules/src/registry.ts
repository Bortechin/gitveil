import { ScanRule } from "./rule.interface.js";
import { privateKeyRule } from "./private-keys.js";
import { githubTokenRule } from "./github-tokens.js";
import { awsCredentialsRule } from "./aws-credentials.js";
import {
  anthropicRule,
  genericBearerTokenRule,
  googleApiKeyRule,
  jwtTokenRule,
  openAiRule,
  slackTokenRule,
  stripeKeyRule
} from "./tokens.js";
import { hardcodedPasswordRule } from "./hardcoded-passwords.js";
import { envFileRule } from "./env-files.js";
import { credentialFileRule } from "./credentials-files.js";
import { personalEmailRule } from "./personal-data.js";
import { localPathRule } from "./local-paths.js";
import { highEntropySecretRule } from "./high-entropy-secrets.js";

export const ALL_RULES: readonly ScanRule[] = [
  privateKeyRule,
  githubTokenRule,
  stripeKeyRule,
  awsCredentialsRule,
  openAiRule,
  anthropicRule,
  slackTokenRule,
  googleApiKeyRule,
  genericBearerTokenRule,
  hardcodedPasswordRule,
  highEntropySecretRule,
  credentialFileRule,
  envFileRule,
  jwtTokenRule,
  personalEmailRule,
  localPathRule
];

export class RuleRegistry {
  private readonly rulesMap = new Map<string, ScanRule>();

  constructor(rules: readonly ScanRule[] = ALL_RULES) {
    for (const rule of rules) {
      this.rulesMap.set(rule.id, rule);
    }
  }

  public getAllRules(): ScanRule[] {
    return Array.from(this.rulesMap.values());
  }

  public getRule(id: string): ScanRule | undefined {
    return this.rulesMap.get(id);
  }

  public getActiveRules(disabledRuleIds: readonly string[] = []): ScanRule[] {
    const disabledSet = new Set(disabledRuleIds);
    return this.getAllRules().filter((rule) => !disabledSet.has(rule.id));
  }
}

export const defaultRuleRegistry = new RuleRegistry();
