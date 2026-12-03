import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fs from "node:fs";
import path from "node:path";
import App from "./App";

// The header shows this lab's own Verified / In progress mark, read from the same /api/shelf call the Shelf link makes (through the lab-proxy
// that call reaches the shelf, whose payload lists every demo with its mark). The lab's own /api/shelf has no demos, so there is no mark then.
const ID = "gateway-claims-lab";
const mark = (status, label, extra = {}) => ({ status, label, note: "", updatedAt: "2026-11-15", source: "shipped", ...extra });

function withShelf(payload) {
  globalThis.fetch = vi.fn(async (url) => {
    const ok = url === "/api/shelf";
    return { ok, status: ok ? 200 : 404, json: async () => (ok ? payload : {}) };
  });
}
beforeEach(() => { window.location.hash = ""; });
afterEach(() => cleanup());

describe("verification mark in the header", () => {
  it("uses the id in docs/shelf-entry.json", () => {
    const entry = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "..", "docs", "shelf-entry.json"), "utf8"));
    expect(entry.demos[0].id).toBe(ID);
  });
  it("shows this lab's own mark beside the Shelf link, and no other lab's", async () => {
    withShelf({ shelfUrl: "http://shelf.example", demos: [{ id: "other-lab", verification: mark("in-progress", "In progress") }, { id: ID, verification: mark("verified", "Verified", { note: "Every tab run on the mock" }) }] });
    render(<App />);
    const bar = within(await screen.findByTestId("top-menu"));
    await bar.findByRole("link", { name: "Shelf" });
    await userEvent.click(bar.getByTestId("menu-button"));
    expect(await bar.findByText("Verified")).toBeInTheDocument();
    expect(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Shelf" })).toBeInTheDocument();
    expect(bar.queryByText("In progress")).toBeNull();
    expect(document.querySelectorAll(".verify")).toHaveLength(1);
    expect(bar.getByText("Verified").closest(".verify")).toHaveAttribute("title", expect.stringContaining("Every tab run on the mock"));
  });
  it("shows nothing when the lab is opened on its own port (its /api/shelf has only shelfUrl) or the shelf has no mark for it", async () => {
    for (const payload of [{ shelfUrl: "http://shelf.example" }, { shelfUrl: "http://shelf.example", demos: [{ id: ID, verification: null }] }, { shelfUrl: "http://shelf.example", demos: [{ id: ID, verification: { status: "none", label: "" } }] }]) {
      withShelf(payload);
      const { unmount } = render(<App />);
      const bar = within(await screen.findByTestId("top-menu"));
      await bar.findByRole("link", { name: "Shelf" });
      await userEvent.click(bar.getByTestId("menu-button"));
      await waitFor(() => expect(screen.queryByTestId("menu-sheet")).not.toBeNull());
      expect(document.querySelector(".verify")).toBeNull(); // the shelf answered, and still no badge
      unmount();
    }
  });
});
