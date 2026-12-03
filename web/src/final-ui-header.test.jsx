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
vi.mock("./components/VerifyMark", () => ({ default: () => null }));

beforeEach(() => { window.location.hash = ""; sessionStorage.clear(); });

test("all ten destinations participate in compact navigation and close it on selection", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Claim gate");
  const navigation = () => document.querySelector('nav[aria-label="Lab sections"]');
  expect(navigation()).toHaveClass("sheet__nav");
  expect(within(navigation()).getAllByRole("link")).toHaveLength(10);
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getAllByRole("link")).toHaveLength(10);
  const sheet = screen.getByTestId("menu-sheet");
  expect(within(sheet).getByTestId("app-vertical-sheet")).toHaveValue("airlines");
  await user.selectOptions(within(sheet).getByTestId("app-vertical-sheet"), "retail");
  expect(within(sheet).getByTestId("app-vertical-sheet")).toHaveValue("retail");
  expect(within(sheet).getByTestId("app-postman-sheet")).toBeInTheDocument();
  expect(within(sheet).getAllByRole("button", { name: "Reset", exact: true })).toHaveLength(1);
  await user.click(within(sheet).getByRole("button", { name: "Reset", exact: true }));
  const { resetWorkspace } = await import("./api.js");
  await waitFor(() => expect(resetWorkspace).toHaveBeenCalled());
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  await user.click(screen.getByTestId("menu-button"));
  await user.click(within(navigation()).getByRole("link", { name: "Diagram" }));
  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  expect(screen.getByTestId("menu-button")).toHaveAttribute("aria-expanded", "false");
  await user.click(screen.getByTestId("menu-button"));
  await user.click(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Diagram", exact: true }));
  expect(screen.queryByTestId("menu-sheet")).toBeNull();
  await user.click(screen.getByTestId("menu-button"));
  expect(within(screen.getByTestId("menu-sheet")).getByRole("link", { name: "Talk track", exact: true }).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ctrlKey: true }))).toBe(true);
  expect(screen.getByTestId("panel")).toHaveTextContent("Diagram");
  expect(screen.getByTestId("menu-sheet")).toBeInTheDocument();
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
