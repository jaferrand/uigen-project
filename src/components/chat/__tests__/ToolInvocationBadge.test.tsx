import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "result" = "call"
): ToolInvocation {
  const base = { toolCallId: "1", toolName, args };
  if (state === "result") {
    return { ...base, state: "result", result: "ok" } as ToolInvocation;
  }
  return { ...base, state: "call" } as ToolInvocation;
}

// str_replace_editor — create
test("shows 'Creating' for str_replace_editor create command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "src/components/Button.tsx",
      })}
    />
  );
  expect(screen.getByText("Creating Button.tsx")).toBeDefined();
});

// str_replace_editor — str_replace
test("shows 'Editing' for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "str_replace",
        path: "src/App.tsx",
      })}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

// str_replace_editor — insert
test("shows 'Editing' for str_replace_editor insert command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "insert",
        path: "src/App.tsx",
      })}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

// str_replace_editor — view
test("shows 'Reading' for str_replace_editor view command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "view",
        path: "src/index.ts",
      })}
    />
  );
  expect(screen.getByText("Reading index.ts")).toBeDefined();
});

// str_replace_editor — undo_edit
test("shows 'Reverting' for str_replace_editor undo_edit command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "undo_edit",
        path: "src/App.tsx",
      })}
    />
  );
  expect(screen.getByText("Reverting App.tsx")).toBeDefined();
});

// file_manager — rename
test("shows 'Renaming' for file_manager rename command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", {
        command: "rename",
        path: "src/old.tsx",
        new_path: "src/new.tsx",
      })}
    />
  );
  expect(screen.getByText("Renaming old.tsx")).toBeDefined();
});

// file_manager — delete
test("shows 'Deleting' for file_manager delete command", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", {
        command: "delete",
        path: "src/unused.tsx",
      })}
    />
  );
  expect(screen.getByText("Deleting unused.tsx")).toBeDefined();
});

// Estado en progreso muestra spinner (no punto verde)
test("shows spinner when state is call", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "src/Foo.tsx",
      }, "call")}
    />
  );
  // El spinner tiene la clase animate-spin
  expect(container.querySelector(".animate-spin")).not.toBeNull();
  // No hay punto verde
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

// Estado completado muestra punto verde (no spinner)
test("shows green dot when state is result", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "src/Foo.tsx",
      }, "result")}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

// Path sin barras — usa el path completo como nombre
test("handles path without slashes", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "App.tsx",
      })}
    />
  );
  expect(screen.getByText("Creating App.tsx")).toBeDefined();
});
