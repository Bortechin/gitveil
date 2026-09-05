import { describe, expect, it } from "vitest";
import {
  anthropicRule,
  awsCredentialsRule,
  credentialFileRule,
  defaultRuleRegistry,
  envFileRule,
  genericBearerTokenRule,
  githubTokenRule,
  googleApiKeyRule,
  hardcodedPasswordRule,
  highEntropySecretRule,
  jwtTokenRule,
  localPathRule,
  openAiRule,
  personalEmailRule,
  privateKeyRule,
  slackTokenRule,
  stripeKeyRule
} from "../index.js";
import { RuleContext } from "../rule.interface.js";

function makeContext(
  content: string,
  relativePath: string = "src/index.ts"
): RuleContext {
  const lines = content.split(/\r?\n/);
  return {
    filePath: `/repo/${relativePath}`,
    relativePath,
    content,
    fileSize: Buffer.byteLength(content),
    lines
  };
}

describe("Detection Rules", () => {
  describe("Private Key Rule", () => {
    it("detects RSA and OPENSSH private key blocks as CRITICAL", () => {
      const pem = `-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0Z3v...\n-----END RSA PRIVATE KEY-----`;
      const findings = privateKeyRule.scan(makeContext(pem, "keys/id_rsa"));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("critical");
      expect(findings[0].ruleId).toBe("private-key");
    });
  });

  describe("GitHub Token Rule", () => {
    it("detects classic and fine-grained GitHub tokens", () => {
      const code = `const token = "ghp_111122223333444455556666777788889999";`;
      const findings = githubTokenRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("critical");
    });
  });

  describe("AWS Credentials Rule", () => {
    it("detects AWS Access Key ID", () => {
      const code = `export const AWS_KEY = "AKIAIOSFODNN7EXAMPLE";`;
      const findings = awsCredentialsRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("high");
    });
  });

  describe("Tokens & Provider Rules", () => {
    it("detects OpenAI API keys", () => {
      const code = `const apiKey = "sk-proj-abc123456789012345678901234567890";`;
      const findings = openAiRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
    });

    it("detects Anthropic API keys", () => {
      const code = `const ant = "sk-ant-api03-abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345678901234";`;
      const findings = anthropicRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
    });

    it("detects Slack tokens", () => {
      const code = `const slack = "xoxb-123456789012-1234567890123-abc123DEF456";`;
      const findings = slackTokenRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
    });

    it("detects live Stripe secret keys as CRITICAL", () => {
      const mockStripeKey = ["sk", "live", "51AbcDefGhiJklMnoPqrStuVwx"].join("_");
      const code = `const stripe = "${mockStripeKey}";`;
      const findings = stripeKeyRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("critical");
    });

    it("detects Google API keys", () => {
      const code = `const gkey = "AIzaSyD-1234567890abcdefghijklmnopqrstuv";`;
      const findings = googleApiKeyRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
    });

    it("detects hardcoded JWTs", () => {
      const code = `const jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";`;
      const findings = jwtTokenRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("medium");
    });

    it("detects generic HTTP Bearer tokens", () => {
      const code = `headers: { Authorization: "Bearer 9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d" }`;
      const findings = genericBearerTokenRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
    });
  });

  describe("Hardcoded Password Rule", () => {
    it("flags hardcoded password assignment", () => {
      const code = `const password = "superSecretPassword123!";`;
      const findings = hardcodedPasswordRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("high");
    });

    it("does NOT flag empty passwords", () => {
      const code = `const password = "";`;
      const findings = hardcodedPasswordRule.scan(makeContext(code));
      expect(findings.length).toBe(0);
    });

    it("does NOT flag process.env or environment lookups", () => {
      const code = `const password = process.env.DB_PASSWORD;`;
      const findings = hardcodedPasswordRule.scan(makeContext(code));
      expect(findings.length).toBe(0);
    });

    it("does NOT flag common benign placeholders", () => {
      const code = `const password = "CHANGE_ME";`;
      const findings = hardcodedPasswordRule.scan(makeContext(code));
      expect(findings.length).toBe(0);
    });
  });

  describe("Environment Files Rule", () => {
    it("flags .env and .env.production as medium risk", () => {
      const findings = envFileRule.scan(makeContext("PORT=3000\n", ".env"));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("medium");

      const prodFindings = envFileRule.scan(makeContext("PORT=3000\n", ".env.production"));
      expect(prodFindings.length).toBe(1);
    });

    it("does NOT flag .env.example or template files", () => {
      const findings = envFileRule.scan(makeContext("PORT=3000\n", ".env.example"));
      expect(findings.length).toBe(0);

      const sampleFindings = envFileRule.scan(makeContext("PORT=3000\n", ".env.sample"));
      expect(sampleFindings.length).toBe(0);
    });
  });

  describe("Credential Files Rule", () => {
    it("flags credentials.json and private key files", () => {
      const findings = credentialFileRule.scan(makeContext("{}", "credentials.json"));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("high");

      const keyFindings = credentialFileRule.scan(makeContext("key", "server.key"));
      expect(keyFindings.length).toBe(1);
      expect(keyFindings[0].severity).toBe("critical");
    });
  });

  describe("Personal Data & Local Paths Rule", () => {
    it("detects personal email addresses at low severity", () => {
      const code = `const admin = "john.doe.personal@gmail.com";`;
      const findings = personalEmailRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("low");
    });

    it("ignores test domains like example.com and github.com", () => {
      const code = `const mail = "test@example.com"; const dev = "bot@users.noreply.github.com";`;
      const findings = personalEmailRule.scan(makeContext(code));
      expect(findings.length).toBe(0);
    });

    it("detects Windows, macOS, and Linux workstation paths", () => {
      const winCode = `const p = "C:\\\\Users\\\\johndoe\\\\Desktop\\\\Gitveil";`;
      const winFindings = localPathRule.scan(makeContext(winCode));
      expect(winFindings.length).toBe(1);
      expect(winFindings[0].severity).toBe("low");

      const macCode = `const p = "/Users/alice/projects/app";`;
      const macFindings = localPathRule.scan(makeContext(macCode));
      expect(macFindings.length).toBe(1);
    });
  });

  describe("High Entropy Secrets Rule", () => {
    it("detects high entropy secret assignments", () => {
      const code = `const apiKey = "9uFb$pQx7!LkZ2@mN4#rTw8%yV1&sD6*";`;
      const findings = highEntropySecretRule.scan(makeContext(code));
      expect(findings.length).toBe(1);
      expect(findings[0].severity).toBe("high");
    });

    it("ignores UUIDs and low-entropy repetitive values", () => {
      const code = `const apiKey = "123e4567-e89b-12d3-a456-426614174000";`;
      const findings = highEntropySecretRule.scan(makeContext(code));
      expect(findings.length).toBe(0);
    });
  });

  describe("Registry Management", () => {
    it("supports disabling rules cleanly", () => {
      const active = defaultRuleRegistry.getActiveRules(["private-key", "github-token"]);
      const activeIds = active.map((r) => r.id);
      expect(activeIds).not.toContain("private-key");
      expect(activeIds).not.toContain("github-token");
      expect(activeIds).toContain("aws-access-key");
    });
  });
});
