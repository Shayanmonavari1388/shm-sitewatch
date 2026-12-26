import assert from "node:assert/strict";
import { validatePublicUrl } from "../src/index.js";

assert.equal(validatePublicUrl("https://example.com/path").ok, true);
assert.equal(validatePublicUrl("http://8.8.8.8/").ok, true);
for (const bad of [
  "http://localhost/admin", "http://127.0.0.1/", "http://10.0.0.1/",
  "http://192.168.1.1/", "http://169.254.169.254/latest/meta-data/",
  "http://[::1]/", "http://[fd00::1]/", "file:///etc/passwd",
  "https://user:pass@example.com/", "https://example.com:8443/",
]) assert.equal(validatePublicUrl(bad).ok, false, bad);
console.log("validatePublicUrl: ok");
