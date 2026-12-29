/**
 * This covers:
 *
 * - Primitive → runtime type mapping
 * - Explicit enum nodes, with literals preserved verbatim
 * - Nullability enforcement
 * - Schema output inference with and without defaults
 * - Default type inference
 * - Deep simplification behavior
 * - Options object typing
 */
import { describe, expectTypeOf, it } from "vitest";
import type { Opts } from "./schemas/opts";
import type {
  Defaults,
  InferEnumFromArray,
  OutputOfPrimitive
} from "./schemas/output";
import type {
  MaybeMakeNonNullable,
  Schema,
  SchemaOutput
} from "./schemas/schemas";
import type { Simplify } from "./schemas/utilities";

describe("Primitive → OutputOfPrimitive mapping", () => {
  it("maps primitives to correct runtime types", () => {
    expectTypeOf<OutputOfPrimitive<"string">>().toEqualTypeOf<string>();
    expectTypeOf<OutputOfPrimitive<"number">>().toEqualTypeOf<number>();
    expectTypeOf<OutputOfPrimitive<"date">>().toEqualTypeOf<Date>();
    expectTypeOf<OutputOfPrimitive<"boolean">>().toEqualTypeOf<boolean>();
  });

  it("parses enum nodes", () => {
    type E = SchemaOutput<{ e: { enum: readonly ["a", "b", "c"] } }>["e"];
    expectTypeOf<E>().toEqualTypeOf<"a" | "b" | "c" | null>();
  });

  it("preserves whitespace in enum literals", () => {
    type E = InferEnumFromArray<readonly [" a ", " b "]>;
    expectTypeOf<E>().toEqualTypeOf<" a " | " b ">();
  });
});

describe("InferEnumFromArray", () => {
  it("produces correct union from an enum tuple", () => {
    type E = InferEnumFromArray<readonly ["x", "y"]>;
    expectTypeOf<E>().toEqualTypeOf<"x" | "y">();
  });
});

describe("MaybeMakeNonNullable", () => {
  it("removes null when default is provided and enforce is true", () => {
    type T = MaybeMakeNonNullable<string | null, true, true>;
    expectTypeOf<T>().toEqualTypeOf<string>();
  });

  it("keeps null when enforce is false", () => {
    type T = MaybeMakeNonNullable<string | null, true, false>;
    expectTypeOf<T>().toEqualTypeOf<string | null>();
  });

  it("keeps null when there is no default", () => {
    type T = MaybeMakeNonNullable<string | null, false, true>;
    expectTypeOf<T>().toEqualTypeOf<string | null>();
  });
});

describe("SchemaOutput", () => {
  const schema = {
    id: { nullable: "string" },
    count: { nullable: "number" },
    meta: {
      object: { active: { nullable: "boolean" } }
    },
    tags: { array: { nullable: "string" } },
    nested: { array: { object: { name: { nullable: "string" } } } }
  } as const satisfies Schema;

  it("infers correct output without defaults", () => {
    type Out = Simplify<SchemaOutput<typeof schema>>;
    expectTypeOf<Out>().toEqualTypeOf<{
      readonly id: string | null;
      readonly count: number | null;
      readonly meta: { readonly active: boolean | null };
      readonly tags: (string | null)[];
      readonly nested: { readonly name: string | null }[];
    }>();
  });

  it("enforces non-null when defaults are provided", () => {
    type D = {
      id: "abc";
      count: 0;
      meta: { active: true };
      tags: [];
      nested: [{ name: "x" }];
    };
    type Out = Simplify<SchemaOutput<typeof schema, D, true>>;
    expectTypeOf<Out>().toEqualTypeOf<{
      readonly id: string;
      readonly count: number;
      readonly meta: { readonly active: boolean };
      readonly tags: string[];
      readonly nested: { readonly name: string }[];
    }>();
  });
});

describe("Defaults", () => {
  const schema = {
    id: "string",
    meta: { object: { active: "boolean" } },
    tags: { array: "string" }
  } as const satisfies Schema;

  it("infers correct default type", () => {
    type Def = Simplify<Defaults<typeof schema>>;
    expectTypeOf<Def>().toEqualTypeOf<{
      readonly id?: string | null;
      readonly meta?: { readonly active?: boolean | null };
      readonly tags?: (string | null | undefined)[];
    }>();
  });
});

describe("Simplify", () => {
  it("deeply simplifies nested mapped types", () => {
    type Nested = { a: { b: { c: string } } };
    type S = Simplify<Nested>;
    expectTypeOf<S>().toEqualTypeOf<{ a: { b: { c: string } } }>();
  });

  it("respects ExcludeType", () => {
    type Nested = { a: Map<string, number> };
    type S = Simplify<Nested>;
    expectTypeOf<S>().toEqualTypeOf<{ a: Map<string, number> }>();
  });
});

describe("Opts", () => {
  const schema = { id: "string" } as const satisfies Schema;
  type D = { id: "abc" };

  it("accepts correct option shapes", () => {
    type O = Opts<typeof schema, D, true>;
    expectTypeOf<O>().toMatchTypeOf<{
      schema: typeof schema;
      defaults?: D;
      enforceDefaults?: true;
      debounce?: number | false;
      pushHistory?: boolean;
      twoWayBinding?: boolean;
      preserveUnknownParams?: boolean;
      invalidateAll?: boolean;
      invalidate?: readonly (string | URL)[];
      shallow?: boolean;
    }>();
  });
});
