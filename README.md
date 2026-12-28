# Login AutoFill

macOS Codex skill for the annoying moment when an agent asks you to paste a password even though the form is autofilled.

Requires Codex on macOS with computer use (`cua_repl`). AutoFill detection was tested in local Chrome with saved credentials.

## Install

Review [SKILL.md](SKILL.md) first.

```sh
mkdir -p "$HOME/.agents/skills"
git clone https://github.com/jsteinberg7/login-autofill.git "$HOME/.agents/skills/login-autofill"
```

Restart Codex if the skill doesn’t appear.

## Try it

> Use `$login-autofill` to check the sign-in page and stop before submitting.

The probe is read-only. It checks origin and `:autofill`, never reads values, and never submits. The skill guides the agent to choose the native picker where accessible.

It cannot verify your identity or provider, or sandbox the agent. You may need Touch ID. No automatic mobile agent.

## Tests

Test with `node --test autofill.test.mjs` on Node 22+ in the repo. Synthetic data only.

[MIT license](LICENSE).
