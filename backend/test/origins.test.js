const test = require("node:test");
const assert = require("node:assert/strict");
const { getAllowedOrigins, isAllowedOrigin } = require("../src/config/origins");

const originalNodeEnv = process.env.NODE_ENV;
const originalFrontendUrl = process.env.FRONTEND_URL;

test.after(() => {
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;

  if (originalFrontendUrl === undefined) delete process.env.FRONTEND_URL;
  else process.env.FRONTEND_URL = originalFrontendUrl;
});

test("production allows only explicitly configured frontend origins", () => {
  process.env.NODE_ENV = "production";
  process.env.FRONTEND_URL = "https://chat.example.com,https://preview.example.com";

  assert.deepEqual(
    [...getAllowedOrigins()],
    ["https://chat.example.com", "https://preview.example.com"],
  );
  assert.equal(isAllowedOrigin("https://chat.example.com"), true);
  assert.equal(isAllowedOrigin("https://attacker.example.com"), false);
});

test("development additionally allows local Vite origins", () => {
  process.env.NODE_ENV = "development";
  process.env.FRONTEND_URL = "";

  assert.equal(isAllowedOrigin("http://localhost:5173"), true);
  assert.equal(isAllowedOrigin("http://127.0.0.1:4173"), true);
  assert.equal(isAllowedOrigin("https://attacker.example.com"), false);
});

test("production requires a frontend origin and rejects URL paths", () => {
  process.env.NODE_ENV = "production";
  process.env.FRONTEND_URL = "";
  assert.throws(() => getAllowedOrigins(), /FRONTEND_URL must be configured/);

  process.env.FRONTEND_URL = "https://chat.example.com/path";
  assert.throws(() => getAllowedOrigins(), /invalid origin/);
});
