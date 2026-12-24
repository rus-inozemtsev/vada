/**
 * @see https://bun.sh/docs/test/writing
 */
import { expect, test } from "bun:test";
import { initials } from "@/lib/initials";

test("takes the first letters of two words", () => {
  expect(initials("Янка Купала Луцэвіч", "yanka@example.com")).toBe("ЯК");
  expect(initials("  ada ", null)).toBe("A");
});

test("takes the first letter of the email without a name", () => {
  expect(initials(null, "ada@example.com")).toBe("A");
  expect(initials(" ", "ada@example.com")).toBe("A");
  expect(initials(null, null)).toBe("");
});
