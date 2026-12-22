// T227 (A60): share links stay byte-identical. fixtures/share-links.json holds, for a few known projects, what the app
// autosaved under `sortimo-planner/project-3` and the link code it made for it, both captured at a2f2bc5 (before
// multiple projects). Never regenerate that file to make a test pass: it is the record of what old links look like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { encodeShare } from "../../src/model/codec.ts";
import { migrate } from "../../src/model/project.ts";
import { toShareBytes } from "../../src/model/share-bin.ts";

const fixtures = JSON.parse(readFileSync(fileURLToPath(new URL("./fixtures/share-links.json", import.meta.url)), "utf8")) as Record<string, { payload: string; code: string }>;
const NAMES = ["EMPTY", "VAN", "WALL", "SPARE", "LINKED"];
// The compressed text depends on the runtime's zlib (CI's Node 22 packs differently), so the exact string is
// compared only under the zlib that made it. Everywhere else the link's uncompressed bytes must still match.
const CAPTURED_ZLIB = "1.2.12";

/** A link code as [mode, the project bytes before compression]. */
const unpack = (code: string) => { const u8 = Buffer.from(code, "base64url"), body = u8.subarray(1); return [u8[0], u8[0] ? inflateRawSync(body) : Buffer.from(body)] as const; };

test("the fixtures are all there", () => assert.deepEqual(Object.keys(fixtures), NAMES));

for (const name of NAMES) {
  test(`share link bytes are unchanged: ${name}`, async () => {
    const { payload, code } = fixtures[name]!, p = migrate(JSON.parse(payload));
    assert.deepEqual(Buffer.from(toShareBytes(p)), unpack(code)[1]);
    const now = await encodeShare(p);
    assert.deepEqual(unpack(now), unpack(code));
    if (process.versions.zlib === CAPTURED_ZLIB) assert.equal(now, code);
  });
}
