// NOTE: Fake mock credentials for scanner demonstration

export function connectToDatabase() {
  const dbPassword = "SuperSecretDatabasePassword123!";
  const dbUser = "admin_service";
  return { dbUser, dbPassword };
}
