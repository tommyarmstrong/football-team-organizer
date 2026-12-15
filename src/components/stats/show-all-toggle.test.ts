import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ShowAllToggle } from "@/components/stats/show-all-toggle";

describe("ShowAllToggle", () => {
  it("says Show fewer while the full list is open", () => {
    const html = renderToStaticMarkup(
      createElement(ShowAllToggle, { expanded: true, onToggle: vi.fn() }),
    );

    expect(html).toContain("Show fewer");
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain("Show less");
    expect(html).not.toContain("Show all");
  });

  it("says Show all while only the top of the list is open", () => {
    const html = renderToStaticMarkup(
      createElement(ShowAllToggle, { expanded: false, onToggle: vi.fn() }),
    );

    expect(html).toContain("Show all");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Show fewer");
  });
});
