import React from "react";
import fs from "node:fs";
import path from "node:path";
import { beforeEach, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App.jsx";

vi.mock("./api.js", () => ({
  getJson: vi.fn(async (url) => url === "/api/info"
    ? { source: "mock", mode: "mock", realAvailable: false, realReason: "Mock only.", version: "0.1.0" }
    : { intro: "Mock teaching", verticals: ["airlines", "retail", "health", "finance"], talkTrack: [] }),
  postJson: vi.fn(async () => ({ ok: true })),
  resetWorkspace: vi.fn(async () => true),
}));
vi.mock("./components/ClaimGate", () => ({ default: () => <div>Claim gate</div> }));
vi.mock("./components/ClaimsUsers", () => ({ default: () => <div>Claims users</div> }));
vi.mock("./components/ScopeGate", () => ({ default: () => <div>Scope gate</div> }));
vi.mock("./components/AgentcoreGov", () => ({ default: () => <div>AgentCore</div> }));
vi.mock("./components/OnBehalfOf", () => ({ default: () => <div>OBO</div> }));
vi.mock("./components/AgentcoreConsole", () => ({ default: () => <div>Console</div> }));
vi.mock("./components/LatestReleases", () => ({ default: () => <div>Latest</div> }));
vi.mock("./components/Posture", () => ({ default: () => <div>Posture</div> }));
vi.mock("./components/DiagramTab", () => ({ default: () => <div>Diagram</div> }));
vi.mock("./components/TalkTrack", () => ({ default: () => <div>Talk track</div> }));
vi.mock("./components/ShelfLink", () => ({ default: () => <a href="https://shelf.example">Shelf</a> }));
vi.mock("./components/VerifyMark", () => ({ default: () => <span data-testid="verify-mark">Verified</span> }));

beforeEach(() => { window.location.hash = ""; sessionStorage.clear(); });

test("all ten destinations participate in compact navigation and close it on selection", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Claim gate");
  const navigation = () => document.querySelector('[data-testid="menu-sheet"] nav[aria-label="Lab sections"]') || document.querySelector('nav[aria-label="Lab sections"]');
  expect(navigation()).toHaveClass("sheet__nav");
  expect(within(navigation()).getAllByRole("link")).toHaveLength(10);
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getAllByRole("link")).toHaveLength(10);
  const sheet = screen.getByTestId("menu-sheet");
  expect(within(sheet).getByTestId("app-vertical-sheet")).toHaveValue("airlines");
  await user.selectOptions(within(sheet).getByTestId("app-vertical-sheet"), "retail");
  expect(within(sheet).getByTestId("app-vertical-sheet")).toHaveValue("retail");
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getByTestId("app-postman-sheet")).toBeInTheDocument();
  expect(within(screen.getByTestId("menu-sheet")).getAllByRole("button", { name: "Reset", exact: true })).toHaveLength(1);
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("button", { name: "Reset", exact: true }));
  const { resetWorkspace } = await import("./api.js");
  await waitFor(() => expect(resetWorkspace).toHaveBeenCalled());
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  expect(screen.getByTestId("panel")).toHaveTextContent("Claim gate");
  await user.click(screen.getByTestId("menu-button"));
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Diagram" }));
  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");
  await user.click(screen.getByTestId("menu-button"));
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("button", { name: "Reset", exact: true }));
  await waitFor(() => expect(resetWorkspace).toHaveBeenCalledTimes(2));
  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");
  expect(window.location.hash).toBe("#diagram");
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getByTestId("verify-mark")).toBeInTheDocument();
  expect(screen.getByTestId("menu-sheet").querySelectorAll('[data-testid="verify-mark"]')).toHaveLength(1);
  await user.click(within(navigation()).getByRole("link", { name: "Diagram" }));

  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");

  await waitFor(() => expect(screen.queryByTestId("menu-sheet")).toBeNull());
  expect(screen.getByTestId("menu-button")).toHaveAttribute("aria-expanded", "false");

  expect(screen.getByTestId("menu-button")).toHaveFocus();
  await user.click(screen.getByTestId("menu-button"));
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Diagram", exact: true }));
  // Reopening immediately must not inherit the first sheet's pending dismissal.
  await user.click(screen.getByTestId("menu-button"));
  const reopened = screen.getByTestId("menu-sheet");
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.getByTestId("menu-sheet")).toBe(reopened);
  expect(screen.getByTestId("menu-button")).toHaveAttribute("aria-expanded", "true");
  await user.click(within(reopened).getByRole("link", { name: "Diagram", exact: true }));
  await waitFor(() => expect(screen.queryByTestId("menu-sheet")).toBeNull());
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Talk track", exact: true }).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ctrlKey: true }))).toBe(true);
  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");
  expect(screen.getByTestId("menu-sheet")).toBeInTheDocument();
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("button", { name: "Help", exact: true }));
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  expect(screen.getByRole("dialog", { name: "Help" })).toBeInTheDocument();
  await user.click(screen.getAllByRole("button", { name: "Close", exact: true }).at(-1));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Help" })).toBeNull());
  expect(screen.getByTestId("menu-button")).toHaveFocus();
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  await user.click(screen.getByTestId("mode-modal-ok"));
  await user.click(screen.getByTestId("menu-button"));
  expect(screen.getByTestId("menu-sheet")).toContainElement(document.activeElement);
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("button", { name: "Help", exact: true }));
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  expect(screen.getByRole("dialog", { name: "Help" })).toBeInTheDocument();
  await user.click(screen.getAllByRole("button", { name: "Close", exact: true }).at(-1));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Help" })).toBeNull());
  expect(screen.getByTestId("menu-button")).toHaveFocus();
});

test("modified Shelf activation stays native and sheet children retain their React keys", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const user = userEvent.setup();
    const { getJson } = await import("./api.js");
    getJson.mockImplementation(async (url) => url === "/api/info"
      ? { source: "mock", mode: "mock", realAvailable: false, realReason: "Mock only.", version: "0.1.0" }
      : url === "/api/shelf" ? { shelfUrl: "https://shelf.example" }
      : { intro: "Mock teaching", verticals: ["airlines", "retail", "health", "finance"], talkTrack: [] });
    render(<App />);
    await screen.findByText("Claim gate");
    await user.click(screen.getByTestId("mode-modal-ok"));
    await user.click(screen.getByTestId("menu-button"));
    const shelf = within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Shelf", exact: true });
    expect(shelf).toHaveAttribute("target", "_blank");
    await waitFor(() => expect(screen.getByTestId("menu-sheet")).toContainElement(shelf));
    const openedSheet = screen.getByTestId("menu-sheet");
    const modifiedClick = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
    expect(shelf.dispatchEvent(modifiedClick)).toBe(true);
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(screen.getByTestId("menu-sheet")).toBe(openedSheet);
    expect(screen.getByTestId("menu-button")).toHaveAttribute("aria-expanded", "true");
    const keyWarnings = errors.mock.calls.filter(args => args.some(value => typeof value === "string" && value.includes('unique "key" prop')));
    expect(keyWarnings).toEqual([]);
  } finally {
    errors.mockRestore();
  }
});

test("keeps the desktop View popover open for its own controls", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Claim gate");
  await user.click(screen.getByTestId("mode-modal-ok"));
  await user.click(screen.getByTestId("view-menu"));
  await user.click(screen.getByTestId("view-font-L"));
  expect(screen.getByTestId("view-pop")).toBeVisible();
  expect(document.documentElement.style.getPropertyValue("--fs")).toBe("18px");
  await user.click(screen.getByTestId("view-theme-dark"));
  expect(document.documentElement.dataset.theme).toBe("dark");
});

test("canonical text-size tokens and compact desktop destinations remain connected", () => {
  const css = fs.readFileSync(path.resolve(process.cwd(), "src", "app.css"), "utf8");
  expect(css).toMatch(/html\s*\{\s*font-size:\s*var\(--fs,\s*16px\);/);
  expect(css).toMatch(/\/\* Destinations and tools always use the accessible sheet:[\s\S]*?\*\//);
  for (const query of ["@media", "@container shell"]) {
    expect(css).not.toContain(`${query} (max-width: 1599px)`);
    expect(css).not.toContain(`${query} (min-width: 1600px)`);
  }
  expect(css).toContain(".shell-bar .top-menu > .top-menu__row > .shell-bar__nav");
  expect(css).toContain(".shell-bar .tbtn.shell__menu { display: inline-flex; }");
});
