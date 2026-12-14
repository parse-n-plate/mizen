import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { poolConfigFromUrl } from "../db";

const REMOTE = "postgresql://postgres.ref:secret@pooler.example.com:5432/postgres";

describe("database connection settings", () => {
  const caPath = join(tmpdir(), `mizen-test-ca-${process.pid}.crt`);
  writeFileSync(caPath, "-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----\n");

  it("encrypts a remote connection without verifying when no certificate is set", () => {
    expect(poolConfigFromUrl(REMOTE).ssl).toEqual({ rejectUnauthorized: false });
  });

  it("verifies the server when a certificate is set", () => {
    const config = poolConfigFromUrl(REMOTE, caPath);
    expect(config.ssl).toMatchObject({ rejectUnauthorized: true });
    expect((config.ssl as { ca: string }).ca).toContain("BEGIN CERTIFICATE");
  });

  it("does not use TLS for a local database or when sslmode is disable", () => {
    expect(
      poolConfigFromUrl("postgresql://postgres:pw@localhost:54322/postgres").ssl
    ).toBeUndefined();
    expect(poolConfigFromUrl(`${REMOTE}?sslmode=disable`).ssl).toBe(false);
  });

  it("refuses to quietly weaken a verify mode", () => {
    expect(() => poolConfigFromUrl(`${REMOTE}?sslmode=verify-full`)).toThrow(
      /MIZEN_DATABASE_CA_CERT/
    );
    expect(poolConfigFromUrl(`${REMOTE}?sslmode=verify-full`, caPath).ssl).toMatchObject({
      rejectUnauthorized: true,
    });
  });

  it("removes every ssl option so the driver cannot override the decision", () => {
    const config = poolConfigFromUrl(
      `${REMOTE}?ssl=0&sslmode=require&sslrootcert=/x.crt&application_name=mizen`,
      caPath
    );
    expect(config.connectionString).toBe(`${REMOTE}?application_name=mizen`);
    expect(config.ssl).toMatchObject({ rejectUnauthorized: true });
  });

  it("explains an unreadable connection string", () => {
    expect(() => poolConfigFromUrl("not a url")).toThrow(/percent codes/);
  });
});
