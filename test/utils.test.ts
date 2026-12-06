import { describe, it, expect } from "vite-plus/test";
import { isTextareaOrInput, mergePlugins } from "~/Utils";

describe("Utils", () => {
  it("isTextareaOrInput detects form elements only", () => {
    expect(isTextareaOrInput(document.createElement("textarea"))).toBe(true);
    expect(isTextareaOrInput(document.createElement("input"))).toBe(true);
    expect(isTextareaOrInput(document.createElement("div"))).toBe(false);
    expect(isTextareaOrInput(null)).toBe(false);
  });

  it("mergePlugins normalizes undefined, empty, string and array plugins", () => {
    expect(mergePlugins(undefined, undefined)).toEqual([]);
    expect(mergePlugins("", "")).toEqual([]);
    expect(mergePlugins("autolink lists", "table")).toEqual(["autolink", "lists", "table"]);
    expect(mergePlugins(["advlist"], ["link", "image"])).toEqual(["advlist", "link", "image"]);
  });
});
