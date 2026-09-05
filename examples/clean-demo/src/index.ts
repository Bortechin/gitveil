/**
 * Example clean application code.
 * Follows 12-factor application design principles: reads secrets from environment variables.
 */

export interface AppConfig {
  port: number;
  apiKey: string;
}

export function loadConfig(): AppConfig {
  const port = parseInt(process.env.PORT || "8080", 10);
  const apiKey = process.env.API_KEY || "";

  if (!apiKey) {
    console.warn("API_KEY environment variable is not configured.");
  }

  return { port, apiKey };
}

export function startServer(): void {
  const config = loadConfig();
  console.log(`Server starting on port ${config.port}...`);
}
