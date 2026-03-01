import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getToolCallLabel } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

// --- getToolCallLabel ---

test("getToolCallLabel: str_replace_editor create", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "create", path: "/App.jsx" })
  ).toBe("Creating App.jsx");
});

test("getToolCallLabel: str_replace_editor str_replace", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "str_replace", path: "/components/Card.tsx" })
  ).toBe("Editing Card.tsx");
});

test("getToolCallLabel: str_replace_editor insert", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "insert", path: "/utils/helpers.ts" })
  ).toBe("Editing helpers.ts");
});

test("getToolCallLabel: str_replace_editor view", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "view", path: "/index.tsx" })
  ).toBe("Viewing index.tsx");
});

test("getToolCallLabel: str_replace_editor undo_edit", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })
  ).toBe("Undoing edit App.jsx");
});

test("getToolCallLabel: str_replace_editor unknown command falls back", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "unknown", path: "/App.jsx" })
  ).toBe("Editing file");
});

test("getToolCallLabel: str_replace_editor missing args falls back", () => {
  expect(getToolCallLabel("str_replace_editor", {})).toBe("Editing file");
});

test("getToolCallLabel: file_manager rename", () => {
  expect(
    getToolCallLabel("file_manager", { command: "rename", path: "/old.jsx" })
  ).toBe("Renaming old.jsx");
});

test("getToolCallLabel: file_manager delete", () => {
  expect(
    getToolCallLabel("file_manager", { command: "delete", path: "/components/Unused.tsx" })
  ).toBe("Deleting Unused.tsx");
});

test("getToolCallLabel: file_manager unknown command falls back", () => {
  expect(
    getToolCallLabel("file_manager", { command: "unknown", path: "/App.jsx" })
  ).toBe("Managing file");
});

test("getToolCallLabel: unknown tool returns toolName", () => {
  expect(getToolCallLabel("some_other_tool", { path: "/foo.js" })).toBe(
    "some_other_tool"
  );
});

test("getToolCallLabel: nested path uses only filename", () => {
  expect(
    getToolCallLabel("str_replace_editor", {
      command: "create",
      path: "/src/components/Button.tsx",
    })
  ).toBe("Creating Button.tsx");
});

// --- ToolCallBadge rendering ---

test("ToolCallBadge shows label and spinner when not done", () => {
  render(
    <ToolCallBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="call"
    />
  );

  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  // Spinner should be present (svg from Loader2)
  const badge = screen.getByText("Creating App.jsx").closest("div");
  expect(badge?.querySelector("svg")).toBeDefined();
});

test("ToolCallBadge shows green dot when done", () => {
  const { container } = render(
    <ToolCallBadge
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  // Green dot: a div with bg-emerald-500
  const dot = container.querySelector(".bg-emerald-500");
  expect(dot).toBeDefined();
  // No spinner svg
  expect(container.querySelector("svg")).toBeNull();
});

test("ToolCallBadge renders editing label for str_replace", () => {
  render(
    <ToolCallBadge
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/components/Card.tsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
});

test("ToolCallBadge renders file_manager delete label", () => {
  render(
    <ToolCallBadge
      toolName="file_manager"
      args={{ command: "delete", path: "/old.jsx" }}
      state="call"
    />
  );

  expect(screen.getByText("Deleting old.jsx")).toBeDefined();
});
