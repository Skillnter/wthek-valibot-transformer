import { KitHttpError } from "http-error-kit";
import * as vLatest from "valibot";
import * as v10 from "valibot10";
import {
  KitValibotTransformer,
  fromValiError,
  isValiError,
  sanitizeValibotIssue,
} from "../src";
import type { IKitValibotIssue } from "../src";

type Valibot = typeof vLatest;

function failure(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected the parse to fail");
}

function issuesOf(error: unknown): IKitValibotIssue[] {
  const kitError = fromValiError(error);
  expect(kitError).toBeInstanceOf(KitHttpError);
  return (kitError?.details as { issues: IKitValibotIssue[] }).issues;
}

describe.each([
  ["valibot 1.6", vLatest],
  ["valibot 1.0", v10 as unknown as Valibot],
])("@wthek/valibot-transformer on %s", (_name, v) => {
  const Login = v.object({
    email: v.pipe(v.string(), v.email()),
    password: v.pipe(v.string(), v.regex(/^(?=.*\d).{8,}$/)),
  });

  it("never sends the request data", () => {
    const error = failure(() =>
      v.parse(Login, { email: "bob@", password: "hunter2" }),
    );
    const kitError = fromValiError(error);
    const sent = JSON.stringify(kitError?.toJSON());
    expect(sent).not.toContain("hunter2");
    expect(sent).not.toContain("bob@");
    expect(issuesOf(error)).toEqual([
      {
        kind: "validation",
        type: "email",
        expected: null,
        message: "Invalid email",
        path: ["email"],
      },
      {
        kind: "validation",
        type: "regex",
        expected: "/^(?=.*\\d).{8,}$/",
        message: "Invalid format: Expected /^(?=.*\\d).{8,}$/",
        path: ["password"],
      },
    ]);
  });

  it("keeps the original issues on the ValiError for logging", () => {
    const error = failure(() =>
      v.parse(Login, { email: "bob@", password: "hunter2" }),
    ) as { issues: { input: unknown }[] };
    fromValiError(error);
    expect(error.issues[1].input).toBe("hunter2");
  });

  it("drops a primitive value from type errors, keeps type names", () => {
    const [primitive] = issuesOf(
      failure(() => v.parse(Login, { email: 123, password: "abcdefgh1" })),
    );
    expect(primitive).toMatchObject({
      kind: "schema",
      type: "string",
      expected: "string",
      message: "Invalid type: Expected string",
    });

    const [object] = issuesOf(
      failure(() => v.parse(Login, { email: {}, password: "abcdefgh1" })),
    );
    expect(object.message).toBe(
      "Invalid type: Expected string but received Object",
    );
  });

  it("gives key paths for nested values and [] for the root", () => {
    const Users = v.object({
      users: v.array(v.object({ email: v.pipe(v.string(), v.email()) })),
    });
    const [nested] = issuesOf(
      failure(() => v.parse(Users, { users: [{ email: "x" }] })),
    );
    expect(nested.path).toEqual(["users", 0, "email"]);

    const [root] = issuesOf(failure(() => v.parse(v.string(), 5)));
    expect(root.path).toEqual([]);
    expect(root.message).toBe("Invalid type: Expected string");
  });

  it("turns Map keys into strings without their contents", () => {
    const Scores = v.map(v.object({}), v.number());
    const [issue] = issuesOf(
      failure(() => v.parse(Scores, new Map([[{ secret: "x" }, "ten"]]))),
    );
    expect(issue.path).toEqual(["[object Object]"]);
  });

  it("drops nested union issues and the value from the union message", () => {
    const [issue] = issuesOf(
      failure(() => v.parse(v.union([v.string(), v.number()]), true)),
    );
    expect(issue).toEqual({
      kind: "schema",
      type: "union",
      expected: "(string | number)",
      message: "Invalid type: Expected (string | number)",
      path: [],
    });
  });

  it("keeps custom messages as they are", () => {
    const Schema = v.pipe(v.string(), v.email("Please enter a valid email"));
    const [issue] = issuesOf(failure(() => v.parse(Schema, "bob@")));
    expect(issue.message).toBe("Please enter a valid email");
  });

  it("drops the value from length messages too", () => {
    const Schema = v.pipe(v.string(), v.minLength(8));
    const [issue] = issuesOf(failure(() => v.parse(Schema, "abc")));
    expect(issue.message).toBe("Invalid length: Expected >=8");
  });

  it("uses the options and throws through KitValibotTransformer", () => {
    const error = failure(() => v.parse(v.string(), 5));
    const kitError = fromValiError(error, {
      message: "Invalid input",
      statusCode: 422,
    });
    expect(kitError?.statusCode).toBe(422);
    expect(kitError?.message).toBe("Invalid input");
    expect(fromValiError(error)?.statusCode).toBe(400);
    expect(fromValiError(error)?.message).toBe("Valibot Validation Failed");
    expect(() => KitValibotTransformer(error)).toThrow(KitHttpError);
  });
});

describe("sanitizeValibotIssue with unusual input", () => {
  it("fills defaults for missing or odd fields", () => {
    expect(sanitizeValibotIssue(null)).toEqual({
      kind: "unknown",
      type: "unknown",
      expected: null,
      message: "Invalid input",
      path: [],
    });
    expect(
      sanitizeValibotIssue({
        kind: "schema",
        type: "string",
        expected: 1,
        message: 2,
        path: "x",
      }),
    ).toMatchObject({ expected: null, message: "Invalid input", path: [] });
    expect(
      sanitizeValibotIssue({ path: [null, { key: Symbol("k") }] }).path,
    ).toEqual(["undefined", "Symbol(k)"]);
  });

  it("leaves messages alone that do not end in the received value", () => {
    const base = { kind: "validation", type: "email", input: "bob@" };
    expect(
      sanitizeValibotIssue({
        ...base,
        received: '"bob@"',
        message: 'Invalid email: Received "other"',
      }).message,
    ).toBe('Invalid email: Received "other"');
    expect(
      sanitizeValibotIssue({ ...base, received: 1, message: "Bad email" })
        .message,
    ).toBe("Bad email");
  });
});

describe("isValiError and non-Valibot errors", () => {
  it("recognises only ValiError-shaped values", () => {
    for (const value of [
      new Error("x"),
      null,
      undefined,
      "ValiError",
      { name: "ValiError" },
      { name: "ValiError", issues: "x" },
      { name: "ZodError", issues: [] },
    ]) {
      expect(isValiError(value)).toBe(false);
      expect(fromValiError(value)).toBeNull();
    }
    expect(isValiError({ name: "ValiError", issues: [] })).toBe(true);
  });

  it("rethrows anything else unchanged", () => {
    const regular = new Error("Standard runtime error");
    expect(() => KitValibotTransformer(regular)).toThrow(regular);
    expect(() => KitValibotTransformer("string error")).toThrow("string error");
  });
});
