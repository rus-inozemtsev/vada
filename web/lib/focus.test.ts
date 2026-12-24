/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import { stepInMenu } from "@/lib/focus";

test("starts from the nearest edge of a menu", () => {
  expect(stepInMenu(-1, 1, 6)).toBe(0);
  expect(stepInMenu(-1, -1, 6)).toBe(5);
});

test("moves through a menu in a circle", () => {
  expect(stepInMenu(2, 1, 6)).toBe(3);
  expect(stepInMenu(5, 1, 6)).toBe(0);
  expect(stepInMenu(0, -1, 6)).toBe(5);
});
