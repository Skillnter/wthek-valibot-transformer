# Official @wthek Extension – Valibot Transformer for `http-error-kit`

**Convert Valibot validation errors into structured `http-error-kit` errors — framework-free**

_Built for projects using [`http-error-kit`][http-error-kit], this utility transforms native Valibot validation errors into rich, consistent `BadRequestError` responses._

> 💡 What the HEK?! Tired of parsing raw Valibot errors? Let `@wthek/valibot-transformer` convert them into usable, standardized errors — no framework needed.

![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/skillnter/wthek-valibot-transformer/main.yml)
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fvalibot-transformer?color=brightgreen)](https://www.npmjs.com/package/@wthek/valibot-transformer)
[![GitHub license](https://img.shields.io/github/license/skillnter/wthek-valibot-transformer?color=brightgreen)](LICENSE)
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fvalibot-transformer)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-valibot-transformer)](https://github.com/Skillnter/wthek-valibot-transformer/issues)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fvalibot-transformer)
[![Bundle Size](https://img.shields.io/bundlejs/size/%40wthek%2Fvalibot-transformer)](https://bundlejs.com/?q=%40wthek%2Fvalibot-transformer)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/f0cff2dcf747487f839e41587fba3dfe)](https://app.codacy.com/gh/Skillnter/wthek-valibot-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/f0cff2dcf747487f839e41587fba3dfe)](https://app.codacy.com/gh/Skillnter/wthek-valibot-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/valibot-transformer/)](https://socket.dev/npm/package/@wthek/valibot-transformer/overview/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-valibot-transformer/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)

## Features

- **Framework-Agnostic** – Works with any HTTP server: Express, Fastify, Hono, NestJS, Koa, etc.
- **Dual Conversion APIs** – Use `KitValibotTransformer` (throwing) or `fromValiError` (non-throwing).
- **Safe issue details** – `details.issues` lists each issue's `kind`, `type`, `expected`, `message` and `path`, never the request data.
- **ES modules and CommonJS** – Valibot errors are recognised from either build, and from any copy of Valibot.
- **Configurable Options** – Customize the error message and HTTP status code (e.g. 422 Unprocessable Entity).
- **Formatter-Friendly** – Customize output using `KitHttpErrorConfig.configureFormatter`.
- **Composable** – Pairs seamlessly with `@wthek/*-middleware` extensions.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Issue Details](#issue-details)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/valibot-transformer http-error-kit
```

> **Peer dependencies:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration. Valibot 1.x is a peer too; this package does not import it.

## Usage

### 1. `KitValibotTransformer` (Throws)

Transforms any `ValiError` into a `KitHttpError` and throws it. If the error is not a `ValiError`, it is thrown unchanged.

```typescript
import { KitValibotTransformer } from "@wthek/valibot-transformer";
import * as v from "valibot";

const schema = v.object({
  name: v.string(),
  age: v.pipe(v.number(), v.minValue(18)),
});

try {
  v.parse(schema, { name: "Hek", age: 14 }); // Fails validation
} catch (err) {
  KitValibotTransformer(err); // Throws KitHttpError with status 400 and issues
}
```

### 2. `fromValiError` (Non-throwing)

Converts a `ValiError` into a `KitHttpError` instance or returns `null` if the error is not a `ValiError`.

```typescript
import * as v from "valibot";
import { fromValiError } from "@wthek/valibot-transformer";

const result = v.safeParse(schema, body);
if (!result.success) {
  // A failed safeParse result has `issues`, not an error: wrap them first.
  throw fromValiError(new v.ValiError(result.issues)); // your @wthek middleware sends the 400
}
```

### With Options

```typescript
import { KitValibotTransformer } from "@wthek/valibot-transformer";

try {
  v.parse(schema, data);
} catch (err) {
  KitValibotTransformer(err, {
    message: "Invalid payload provided",
    statusCode: 422, // Unprocessable Entity
  });
}
```

## Options

| Option       | Type     | Default                       | Description                                                |
| ------------ | -------- | ----------------------------- | ---------------------------------------------------------- |
| `message`    | `string` | `"Valibot Validation Failed"` | Custom error message for the transformed error.            |
| `statusCode` | `number` | `400`                         | Custom HTTP status code to assign to the validation error. |

## Issue Details

Each issue in `details.issues` has only these fields:

```json
{
  "kind": "validation",
  "type": "regex",
  "expected": "/^(?=.*\\d).{8,}$/",
  "message": "Invalid format: Expected /^(?=.*\\d).{8,}$/",
  "path": ["password"]
}
```

| Field      | Meaning                                                                    |
| :--------- | :------------------------------------------------------------------------- |
| `kind`     | `"schema"`, `"validation"` or `"transformation"`                           |
| `type`     | The schema or action that failed: `"string"`, `"email"`, `"min_length"`... |
| `expected` | What was expected (`"string"`, `">=8"`), or `null`                         |
| `message`  | The issue's message, without the rejected value                            |
| `path`     | Keys from the root to the failing value; `[]` for the root                 |

Valibot's own issues also carry the rejected value (`input`, `received`) and, in every path item, the whole parent object, so a password would be sent next to an invalid email. Those fields are dropped. Valibot's default messages end with the rejected value (`Invalid email: Received "bob@"`); that ending is removed (`Invalid email`). Your own messages are sent as you wrote them, so do not put the value in them. Type and class names stay (`Expected string but received Object`).

The full issues stay on the original `ValiError` for your logs. `sanitizeValibotIssue()` is exported if you build responses yourself.

### With Express / Fastify / Hono / NestJS

Use the transformer early in your error-handling pipeline — before applying framework-specific middleware like:

- [@wthek/express-middleware][@wthek/express-middleware]
- [@wthek/fastify-middleware][@wthek/fastify-middleware]
- [@wthek/hono-middleware][@wthek/hono-middleware]
- [@wthek/nestjs-middleware][@wthek/nestjs-middleware]

This ensures validation errors are transformed into `http-error-kit` errors early, allowing WTHek middleware to handle them cleanly.

### Custom Formatting with `KitHttpErrorConfig`

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    code: statusCode,
    msg: message,
    extra: details,
    traceId: args[0] || "0fcb44cb-4f09-4900-8c4f-73ddd37ffe0a",
  }),
);
```

## Migrating from 1.x

- **`details.issues` no longer holds the request data.** 1.x sent Valibot's issues as they are, including the rejected value and the whole request object in each path item (a password next to an invalid email). 2.0 sends only `kind`, `type`, `expected`, `message` and `path`, and `path` is a list of keys (`["user", "email"]`) instead of Valibot's path items. Update clients that read `issue.input`, `issue.received` or `issue.path[n].key`.
- **Default messages end before the rejected value:** `Invalid email: Received "bob@"` is now `Invalid email`.
- **Requires `http-error-kit` 2.x**, as a peer dependency.
- New exports: `isValiError()`, `sanitizeValibotIssue()`, and the `IKitValibotIssue` and `IValiErrorLike` types.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Valibot Validation Error Rule

- When validating input with Valibot, transform validation failures into `http-error-kit` errors using `@wthek/valibot-transformer`.
- For synchronous schema parsing: wrap in `try ... catch (err)` and invoke `KitValibotTransformer(err)`.
- For `v.safeParse()` flows: if `!result.success`, convert with `fromValiError(new v.ValiError(result.issues))`.
- Pair with `@wthek/*-middleware` to automatically serialize validation issues into structured HTTP responses.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the official list of extensions**: [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/valibot-transformer` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/valibot-transformer). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/valibot-transformer` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
[@wthek/express-middleware]: https://www.npmjs.com/package/@wthek/express-middleware
[@wthek/fastify-middleware]: https://www.npmjs.com/package/@wthek/fastify-middleware
[@wthek/hono-middleware]: https://www.npmjs.com/package/@wthek/hono-middleware
[@wthek/nestjs-middleware]: https://www.npmjs.com/package/@wthek/nestjs-middleware
