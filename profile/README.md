<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg">
  <img src="./assets/hero-dark.svg" width="100%" alt="AuthForge: licensing API for desktop software. Keys that survive your store, revoked on a refund or a chargeback. An app asks for a license key, AuthForge checks it, binds it to the machine and answers with a signed session.">
</picture>

<a href="https://app.authforge.cc/auth?signup=1"><img src="./assets/button-start.svg" height="40" alt="Start building"></a>
<a href="https://docs.authforge.cc"><img src="./assets/button-docs.svg" height="40" alt="Read the docs"></a>
<a href="https://app.authforge.cc/demo"><img src="./assets/button-demo.svg" height="40" alt="Try the dashboard demo"></a>
<a href="https://discord.gg/dJ498NkbN3"><img src="./assets/button-discord.svg" height="40" alt="Join the Discord"></a>

[Pick an SDK](#pick-your-sdk) · [Quick start](#quick-start) · [How it works](#how-a-license-check-works) · [What's included](#whats-included) · [Guides](#i-want-to) · [Command line](#the-command-line) · [AI agents](#building-with-an-ai-agent) · [Help](#help-and-community)

</div>

## Welcome

[AuthForge](https://authforge.cc) is software licensing for desktop apps. Your license keys live in AuthForge, not in your payment provider, so they stay yours when you change stores; import the ones you already sold. Connect Stripe and a full refund or a chargeback revokes the license it paid for. Add an SDK to your program and it checks the customer's key, binds it to their machine, and verifies that every answer really came from AuthForge.

This organization is the open-source side of it: **six SDKs** and **a command line**, all MIT-licensed. The service itself (the dashboard, the API and the customer portal) lives at [authforge.cc](https://authforge.cc).

New here? Start with the SDK for your language, or [run one request against the live API](#try-it-before-you-sign-up) before you sign up for anything.

## Pick your SDK

| Language | Install | Latest | |
| :-- | :-- | :-- | :-- |
| **[Python](https://github.com/AuthForgeCC/authforge-python)**<br><sub>3.9+</sub> | `pip install authforge-sdk` | [![PyPI](https://img.shields.io/pypi/v/authforge-sdk?label=PyPI&logo=pypi&logoColor=white&color=2d8a5f&labelColor=16191f)](https://pypi.org/project/authforge-sdk/) | [Source](https://github.com/AuthForgeCC/authforge-python)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/python) |
| **[Node.js](https://github.com/AuthForgeCC/authforge-node)**<br><sub>18+, no dependencies</sub> | `npm install @authforgecc/sdk` | [![npm](https://img.shields.io/npm/v/%40authforgecc%2Fsdk?label=npm&logo=npm&logoColor=white&color=2d8a5f&labelColor=16191f)](https://www.npmjs.com/package/@authforgecc/sdk) | [Source](https://github.com/AuthForgeCC/authforge-node)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/node) |
| **[C#](https://github.com/AuthForgeCC/authforge-csharp)**<br><sub>.NET 6+</sub> | `dotnet add package AuthForge` | [![NuGet](https://img.shields.io/nuget/v/AuthForge?label=NuGet&logo=nuget&logoColor=white&color=2d8a5f&labelColor=16191f)](https://www.nuget.org/packages/AuthForge/) | [Source](https://github.com/AuthForgeCC/authforge-csharp)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/csharp) |
| **[Rust](https://github.com/AuthForgeCC/authforge-rust)**<br><sub>1.70+</sub> | `cargo add authforge` | [![crates.io](https://img.shields.io/crates/v/authforge?label=crates.io&logo=rust&logoColor=white&color=2d8a5f&labelColor=16191f)](https://crates.io/crates/authforge) | [Source](https://github.com/AuthForgeCC/authforge-rust)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/rust) |
| **[Go](https://github.com/AuthForgeCC/authforge-go)**<br><sub>1.21+, stdlib only</sub> | `go get github.com/AuthForgeCC/authforge-go/v3@latest` | [![Go module](https://img.shields.io/github/v/tag/AuthForgeCC/authforge-go?label=Go%20module&logo=go&logoColor=white&sort=semver&color=2d8a5f&labelColor=16191f)](https://github.com/AuthForgeCC/authforge-go/releases) | [Source](https://github.com/AuthForgeCC/authforge-go)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/go) |
| **[C++](https://github.com/AuthForgeCC/authforge-cpp)**<br><sub>C++17, CMake</sub> | `FetchContent` or `find_package`: see the [guide](https://docs.authforge.cc/sdk/cpp) | [![GitHub](https://img.shields.io/github/v/tag/AuthForgeCC/authforge-cpp?label=GitHub&logo=cplusplus&logoColor=white&sort=semver&color=2d8a5f&labelColor=16191f)](https://github.com/AuthForgeCC/authforge-cpp/releases) | [Source](https://github.com/AuthForgeCC/authforge-cpp)&nbsp;·&nbsp;[Guide](https://docs.authforge.cc/sdk/cpp) |

> [!TIP]
> The six SDKs are tested against the same vector files, so a device ID or a signature worked out in one language matches in every other. You can ship a C++ app and a Python tool on the same license and they agree about the machine.

## Quick start

1. **[Create an account](https://app.authforge.cc/auth?signup=1).** It comes with 1,000 free credits and asks for no card.
2. **Create an app** in the dashboard. Your program needs the App ID and the Public Key, and neither is a secret. The App Secret in the same dialog is for a server of your own.
3. **Install the SDK** for your language from the table above.
4. **Ask for a key and call `login`:**

<details open>
<summary><b>Python</b></summary>

```python
from authforge import AuthForgeClient

client = AuthForgeClient(
    app_id="YOUR_APP_ID",
    app_secret=None,  # or your app secret, if your app requires it
    public_key="YOUR_PUBLIC_KEY",
)

license_key = input("Enter license key: ")

if client.login(license_key):
    print("License OK")
    # Your app logic here; the signed session covers the grace period
else:
    failure = client.get_last_failure()
    code = failure["code"] if failure else "unknown"
    detail = str(failure["error"]) if failure and failure["error"] else code
    message = f"License check failed: {code}. What each code means: https://docs.authforge.cc/api/errors"
    raise SystemExit(message if detail == code else f"{message}\n{detail}")
```

</details>

<details>
<summary><b>Node.js</b></summary>

```javascript
import { AuthForgeClient } from '@authforgecc/sdk';
import * as readline from 'node:readline/promises';

const client = new AuthForgeClient({
    appId: 'YOUR_APP_ID',
    publicKey: 'YOUR_PUBLIC_KEY',
});

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const key = await rl.question('Enter license key: ');
rl.close();

if (await client.login(key)) {
    console.log('License OK');
    // Your app logic here; the signed session covers the grace period
} else {
    const failure = client.getLastFailure();
    console.error(`License check failed: ${failure?.code ?? 'unknown'}. What each code means: https://docs.authforge.cc/api/errors`);
    const detail = failure?.error?.message;
    if (detail && detail !== failure.code) console.error(detail);
    process.exit(1);
}
```

</details>

<details>
<summary><b>C#</b></summary>

```csharp
using AuthForge;

var client = new AuthForgeClient(
    appId: "YOUR_APP_ID",
    appSecret: null, // or your app secret, if your app requires it
    publicKey: "YOUR_PUBLIC_KEY"
);

Console.Write("Enter license key: ");
var key = Console.ReadLine() ?? "";

if (client.Login(key))
{
    Console.WriteLine("License OK");
    // Your app logic here; the signed session covers the grace period
}
else
{
    var failure = client.LastFailure;
    Console.Error.WriteLine($"License check failed: {failure?.Code ?? "unknown"}. What each code means: https://docs.authforge.cc/api/errors");
    var detail = failure?.Exception?.Message;
    if (!string.IsNullOrEmpty(detail) && detail != failure?.Code) Console.Error.WriteLine(detail);
    Environment.Exit(1);
}
```

</details>

<details>
<summary><b>Rust</b></summary>

```rust
use authforge::{AuthForgeClient, AuthForgeConfig};
use std::io::Write;

fn main() {
    let client = AuthForgeClient::new(AuthForgeConfig {
        app_id: "YOUR_APP_ID".into(),
        public_key: "YOUR_PUBLIC_KEY".into(),
        ..Default::default()
    });

    print!("Enter license key: ");
    std::io::stdout().flush().unwrap();
    let mut key = String::new();
    std::io::stdin().read_line(&mut key).unwrap();
    let key = key.trim();

    match client.login(key) {
        Ok(_) => {
            println!("License OK");
            // Your app logic here; the signed session covers the grace period
        }
        Err(err) => {
            eprintln!("License check failed: {}. What each code means: https://docs.authforge.cc/api/errors", err.code());
            if err.to_string() != err.code() {
                eprintln!("{err}");
            }
            std::process::exit(1);
        }
    }
}
```

</details>

<details>
<summary><b>Go</b></summary>

```go
package main

import (
    "bufio"
    "fmt"
    "os"
    "strings"

    "github.com/AuthForgeCC/authforge-go/v3"
)

func main() {
    client, err := authforge.New(authforge.Config{
        AppID:     "YOUR_APP_ID",
        PublicKey: "YOUR_PUBLIC_KEY",
    })
    if err != nil {
        fmt.Fprintf(os.Stderr, "Init failed: %v\n", err)
        os.Exit(1)
    }

    reader := bufio.NewReader(os.Stdin)
    fmt.Print("Enter license key: ")
    key, _ := reader.ReadString('\n')
    key = strings.TrimSpace(key)

    if _, err := client.Login(key); err != nil {
        fmt.Fprintf(os.Stderr, "License check failed: %s. What each code means: https://docs.authforge.cc/api/errors\n", authforge.ErrorCode(err))
        fmt.Fprintln(os.Stderr, err)
        os.Exit(1)
    }

    fmt.Println("License OK")
    // Your app logic here; the signed session covers the grace period
}
```

</details>

<details>
<summary><b>C++</b></summary>

```cpp
#include "authforge_sdk.h"
#include <iostream>
#include <string>

int main() {
    authforge::AuthForgeClient client(
        "YOUR_APP_ID",
        "",  // or your app secret, if your app requires it
        "YOUR_PUBLIC_KEY"
    );

    std::string key;
    std::cout << "Enter license key: ";
    std::getline(std::cin, key);

    if (client.Login(key)) {
        std::cout << "License OK" << std::endl;
        // Your app logic here; the signed session covers the grace period
    } else {
        const auto failure = client.GetLastFailure();
        std::cerr << "License check failed: " << (failure ? failure->code : std::string("unknown"))
                  << ". What each code means: https://docs.authforge.cc/api/errors" << std::endl;
        if (failure && !failure->message.empty() && failure->message != failure->code) {
            std::cerr << failure->message << std::endl;
        }
        return 1;
    }

    return 0;
}
```

</details>

5. **Generate a license key** in the dashboard, run your program and enter it. The key is now active and bound to your machine.

The [Quick Start](https://docs.authforge.cc/quickstart) in the docs walks through the same steps, and lists what usually goes wrong on a first run and how to fix it.

### Try it before you sign up

There is a public sandbox app on the live API. This asks it to validate a license, and what comes back is a real signed response:

```bash
curl -sS -X POST https://auth.authforge.cc/auth/validate \
  -H "Content-Type: application/json" \
  --data-binary @- <<EOF
{
  "appId":      "789ffbc6-555c-4a3c-8e9b-89be6f865195",
  "appSecret":  "demo-key-1a73-471e-ad08-8bd159b7e69c",
  "licenseKey": "HE6H-S2V5-PKMW-WDVD",
  "hwid":       "demo-machine-001",
  "nonce":      "$(openssl rand -hex 16)"
}
EOF
```

[Try it without signing up](https://docs.authforge.cc/try-it) has the PowerShell version and a few lines of Node.js that check the signature yourself. To click around instead, open the [dashboard demo](https://app.authforge.cc/demo).

## How a license check works

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Your customer
    participant App as Your app with the SDK
    participant API as AuthForge API

    Customer->>App: Enters a license key
    App->>API: POST /auth/validate (key, device ID, fresh nonce)
    Note right of API: Is the key active?<br/>Not expired or revoked?<br/>Is there a free seat?
    API-->>App: Session, signed with your app's Ed25519 key
    Note over App: Checks the signature and the nonce<br/>with your public key
    App-->>Customer: Unlocked
    Note over App,API: Grace period: the app runs on the signed session, 24 hours by default
    opt Near the session's end, or on a timer with online check-ins
        App->>API: POST /auth/heartbeat
        API-->>App: Signed confirmation, session refreshed
    end
```

- **One request unlocks the app.** The server checks the key, its expiry and its seats, binds the device, and signs the answer. The SDK refuses any answer that is unsigned, altered or replayed.
- **After that the app runs without the network** for the grace period: 24 hours by default, anywhere from 1 hour to 7 days if you ask. Near the end, the SDK refreshes the session with one request.
- **Revoking is your call.** By default a revoked key stops when its session is next refreshed. Turn on online check-ins and it stops at the next check-in, every 15 minutes unless you change it.
- **Some machines never go online.** For those there are [offline license files](https://docs.authforge.cc/features/offline-license-files): signed in the cloud, verified on the machine with only your public key.

[Core Concepts](https://docs.authforge.cc/concepts) has the long version.

## What's included

<table>
<tr>
<td width="50%" valign="top">
<b><a href="https://docs.authforge.cc/api/licenses">License keys</a></b><br>
Generate them one at a time or in bulk, set an expiry or make them lifetime, revoke them, or <a href="https://docs.authforge.cc/guides/import-licenses">import the keys you already sold</a> so customers keep theirs.
</td>
<td width="50%" valign="top">
<b><a href="https://docs.authforge.cc/features/hwid-locking">Hardware locking</a></b><br>
Each key is bound to the machines it was activated on. You choose how many devices one key may use.
</td>
</tr>
<tr>
<td valign="top">
<b><a href="https://docs.authforge.cc/best-practices/security">Signed answers</a></b><br>
Every answer that lets your app run is signed with a key that belongs to your app alone, and carries the nonce your app sent. A fake server or a replayed answer is rejected.
</td>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/offline-license-files">Offline license files</a></b><br>
A signed <code>.authforge</code> file for air-gapped machines, verified with no network at all.
</td>
</tr>
<tr>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/variables">Variables</a></b><br>
Key-value settings delivered inside the signed answer, per app or per license. Use them for feature flags, plans and remote configuration.
</td>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/commerce">Commerce</a></b><br>
Connect Stripe, map prices to license templates, and the buyer gets a key by email when the payment clears.
</td>
</tr>
<tr>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/portal">Customer portal</a></b><br>
Customers move their own license to a new computer, within limits you set. Fewer support emails.
</td>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/webhooks">Webhooks</a></b><br>
Signed HTTP calls to your backend when a license is created, validated, revoked, bound to a new device and more.
</td>
</tr>
<tr>
<td valign="top">
<b><a href="https://docs.authforge.cc/api/overview">Developer API</a></b><br>
A REST API with scoped keys for apps, licenses, variables, webhooks and logs. Management calls cost no credits.
</td>
<td valign="top">
<b><a href="https://docs.authforge.cc/features/security">Block and allow lists</a></b><br>
Shut out a device or an IP address for one app, or allow only the ones you name.
</td>
</tr>
</table>

Apps, licenses and devices are unlimited. You pay per validation, in credits, never per product or seat: [pricing](https://authforge.cc/pricing/).

## I want to…

| I want to… | Start here |
| :-- | :-- |
| Sell keys through Stripe and have them emailed to buyers | [Set up Stripe](https://docs.authforge.cc/features/commerce/stripe) · [Purchase email](https://docs.authforge.cc/features/commerce/purchase-email) |
| Run my own Stripe webhook instead | [Custom Stripe webhooks](https://docs.authforge.cc/guides/stripe) |
| Keep the keys I already sold somewhere else | [Import existing license keys](https://docs.authforge.cc/guides/import-licenses) · [Migrate from Lemon Squeezy](https://docs.authforge.cc/guides/migrate-from-lemon-squeezy) |
| Sell subscriptions | [Subscription lifecycle](https://docs.authforge.cc/guides/subscriptions) |
| Unlock features by plan | [Tiered licensing](https://docs.authforge.cc/guides/tiered-licensing) · [Feature flags](https://docs.authforge.cc/guides/feature-flags) |
| Sell an app that runs offline after one activation | [Sell offline apps](https://docs.authforge.cc/guides/sell-offline-apps) · [Self-serve activation](https://docs.authforge.cc/features/self-serve-activation) |
| Sell to machines that never go online | [Offline license files](https://docs.authforge.cc/features/offline-license-files) · [Activation requests](https://docs.authforge.cc/guides/activation-requests) |
| Create and revoke keys from my own backend | [Developer API](https://docs.authforge.cc/api/overview) · [Build your own integration](https://docs.authforge.cc/guides/custom-integration) |
| Make the license prompt pleasant | [UX patterns](https://docs.authforge.cc/best-practices/ux-patterns) · [SDK best practices](https://docs.authforge.cc/sdk/best-practices) |
| Keep my credit use low | [Managing credits](https://docs.authforge.cc/best-practices/credit-management) |
| License a Discord or Telegram bot per user, not per machine | [Discord bot](https://docs.authforge.cc/guides/discord-bot) · [Telegram bot](https://docs.authforge.cc/guides/telegram-bot) · [HWID override](https://docs.authforge.cc/guides/hwid-override) |

## The command line

<a href="https://github.com/AuthForgeCC/authforge-cli"><img src="https://raw.githubusercontent.com/AuthForgeCC/authforge-cli/main/media/demo.gif" width="100%" alt="The authforge CLI's interactive mode: browsing apps, filtering licenses, issuing three new ones and watching the live log"></a>

[`authforge`](https://github.com/AuthForgeCC/authforge-cli) manages apps, licenses, webhooks and the authentication log from a terminal, a script or CI. Run it with no arguments for the full-screen view above (recorded against made-up data), or with a command for one result and an exit code.

```sh
npm install -g authforge                 # needs Node.js 22.12 or later
authforge login                          # pairs this device in your browser; no password in the terminal

authforge use "My Game"                  # the app the next commands work on
authforge licenses create --days 30      # issue a 30-day license
authforge logs tail --failures           # watch failed authentications live
```

Every command takes `--json`, and output that is piped is plain text, so it fits in scripts as it is. The [CLI guide](https://docs.authforge.cc/cli) lists every command.

> [!NOTE]
> The CLI is for you, the developer. It is not an SDK: to license a Node.js program, use [`@authforgecc/sdk`](https://github.com/AuthForgeCC/authforge-node).

## Building with an AI agent?

There are two jobs here, and an agent can do both.

### Adding licensing to your code

The docs are published in forms an agent can read whole:

- [`llms-full.txt`](https://docs.authforge.cc/llms-full.txt): the entire documentation in one file. [`llms.txt`](https://docs.authforge.cc/llms.txt) is the short index.
- An MCP server at `https://docs.authforge.cc/mcp`, for tools that can search and fetch pages on demand.
- An `AGENTS.md` in the root of every SDK repository.

<details>
<summary><b>A prompt for adding licensing to a project</b></summary>

```text
Integrate AuthForge licensing into this project.

1. Fetch and read https://docs.authforge.cc/llms-full.txt end-to-end. Treat it as authoritative over prior knowledge, cached GitHub READMEs, and older SDK versions that required heartbeatMode "SERVER" or "LOCAL". Follow docs.authforge.cc and check the installed SDK version.
2. Inspect this project first (language/framework, entrypoint, config/secrets, existing login UI). Do not write code until you understand it.
3. Use the official AuthForge SDK for my language. Verify Ed25519 signatures on every response (the SDK does this). Handle every public auth error code from the docs, not just the happy path.
4. Default behavior: activate online once, then run through the grace period (signed session TTL; 24h by default, configurable up to 7 days). Do not enable online check-ins unless I ask.
5. Before enabling online check-ins (periodic /auth/heartbeat), explain pros and cons — revocation, expiry and HWID resets taking effect at the next check-in instead of near the end of the session vs credit cost and needing connectivity during the session — and wait for my go-ahead.
6. Do NOT use offline license files (loginFromFile / .authforge) unless I explicitly say the target machines are air-gapped; if I do, follow the docs' "Offline license files" page and keep the online path for everyone else. Do not invent a .authforge file from words like "offline" or "no internet" — the grace period already covers ordinary connectivity gaps.
```

</details>

### Running your account

The [command line](#the-command-line) was built for scripts, so an agent with a shell can use it as it is: issue a test key, find out why a customer's key is refused, read the authentication log.

- **It never waits for an answer.** Every command takes `--json`, a failure is an exit code and a JSON error, and without a terminal anything destructive fails unless it is given `--yes`.
- **It explains itself.** `authforge <command> --help` lists every flag, the scope the command needs, and examples.
- **You decide what the agent may do.** `authforge login --scopes read` asks for a key that can only look. You approve it in your browser, where you see its scopes and choose whether it lives 7, 30 or 90 days. Add one scope at a time when it needs more, for example `--scopes +write:licenses`.

<details>
<summary><b>A prompt for managing an account</b></summary>

```text
You can manage my AuthForge account with the `authforge` command line.

1. Run `authforge whoami --json` first. If I am not signed in, run `authforge login --scopes read` and wait: I approve the code in my browser.
2. Learn each command from `authforge --help` and `authforge <command> --help` before you use it. Do not guess flags.
3. Pass --json to every command and read the exit code: 3 means the key is missing, expired or lacks a scope; 5 means rate limited; 6 means out of credits.
4. If a command fails for a missing scope, tell me which one and why you need it. Do not sign in again with more scopes unless I say so.
5. Ask me before anything that revokes, deletes or pauses, and before passing --yes.
6. Do not create apps: a new app's secret is printed once, and I want to store it myself.
```

</details>

> [!CAUTION]
> `authforge apps create` prints the new app's secret, once. If an agent runs it, the secret is in the agent's transcript. Create apps yourself, or rotate the secret in the dashboard afterwards.

[Developing with AI](https://docs.authforge.cc/guides/ai-development) in the docs covers both in full.

## Help and community

| You have | Go to |
| :-- | :-- |
| **A question, or something to show** | The [Discord server](https://discord.gg/dJ498NkbN3). It is public, so keep keys and secrets out of it. |
| **A bug or a request for an SDK or the CLI** | An issue on that repository. A minimal example and the SDK version help a lot. |
| **Your account or billing** | [support@authforge.cc](mailto:support@authforge.cc) |
| **A security problem** | [security@authforge.cc](mailto:security@authforge.cc), with steps to reproduce. Please do not open a public issue. Confirmed reports are answered within one business day. |
| **Is it down?** | The [status page](https://authforge.cc/status/) |

<div align="center">
<br>

<sub>
<a href="https://authforge.cc">Website</a> ·
<a href="https://docs.authforge.cc">Docs</a> ·
<a href="https://app.authforge.cc/dashboard">Dashboard</a> ·
<a href="https://authforge.cc/pricing/">Pricing</a> ·
<a href="https://authforge.cc/security/">Security</a> ·
<a href="https://authforge.cc/status/">Status</a> ·
<a href="https://discord.gg/dJ498NkbN3">Discord</a>
</sub>

<br>

<sub>The SDKs and the CLI are MIT-licensed. Thanks for building with AuthForge.</sub>

</div>
