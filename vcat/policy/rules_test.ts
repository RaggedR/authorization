// rules_test.ts — the numbered law is the single source of truth, so guard its integrity:
// the ids are unique and contiguous, RULE_IDS agrees with RULES, and the committed markdown
// has not drifted from lawText() (regenerate it if this fails — do not hand-edit the .md).

import { assert, assertEquals } from "jsr:@std/assert@1";
import { lawText, RULE_IDS, RULES } from "./rules.ts";

Deno.test("rule ids are unique and contiguous from 1", () => {
  const ids = RULES.map((r) => r.id);
  assertEquals(new Set(ids).size, ids.length, "rule ids must be unique");
  assertEquals(ids, Array.from({ length: RULES.length }, (_, i) => i + 1), "ids must be 1..N contiguous");
  assertEquals(RULE_IDS.size, RULES.length);
});

Deno.test("every rule has a topic, title, text and a real-law anchor", () => {
  for (const r of RULES) {
    assert(r.title.trim() !== "", `rule ${r.id} needs a title`);
    assert(r.text.trim() !== "", `rule ${r.id} needs text`);
    assert(r.act.trim() !== "", `rule ${r.id} needs an act anchor`);
  }
});

Deno.test("lawText cites every rule number and keeps the SIMULATION banner", () => {
  const law = lawText();
  assert(law.includes("SIMULATION ONLY"), "the law must carry the simulation banner");
  for (const r of RULES) {
    assert(law.includes(`${r.id}. ${r.title}`), `lawText must render rule ${r.id}`);
  }
});

Deno.test("the committed markdown has not drifted from lawText() (regenerate if this fails)", async () => {
  const onDisk = await Deno.readTextFile(new URL("./residential-tenancies.md", import.meta.url));
  assertEquals(
    onDisk,
    lawText(),
    "policy/residential-tenancies.md is generated from rules.ts — regenerate it, do not hand-edit",
  );
});
