"""Build both system prompts from the same source files, so the rules are word-for-word identical.

Agent A (one big prompt) = shared base prompt + every procedure pasted in.
Agent B (procedures)     = shared base prompt only; the procedures are uploaded as Procedures.
"""
import pathlib, re

root = pathlib.Path(__file__).parent
base = (root / "agents/shared-base-prompt.md").read_text().strip()

sections = []
for f in sorted((root / "procedures").glob("*.md")):
    head, body = re.match(r"---\n(.*?)\n---\n(.*)", f.read_text(), re.S).groups()
    meta = dict(line.split(": ", 1) for line in head.splitlines())
    lock = "\nOnly for a verified caller." if "is_verified" in meta["visibility"] else ""
    sections.append(f"### {meta['name']}\nWhen: {meta['trigger']}{lock}\n{body.strip()}")

(root / "agents/agent-a-system-prompt.md").write_text(
    base + "\n\n## How to handle each request\n\n" + "\n\n".join(sections) + "\n")
(root / "agents/agent-b-system-prompt.md").write_text(base + "\n")
print("A:", len((root / "agents/agent-a-system-prompt.md").read_text().split()), "words")
print("B:", len(base.split()), "words")
