/** @vitest-environment jsdom */
import { describe, expect, it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InfoButton, InfoPopoverHost } from "./InfoPopover";
import { SortTable } from "./ui";

afterEach(() => {
  cleanup();
});

function renderWithHost(ui: React.ReactNode) {
  return render(
    <>
      <InfoPopoverHost />
      {ui}
    </>,
  );
}

describe("info popover interaction", () => {
  it("opens a glossary explanation on click and closes on Escape", async () => {
    const user = userEvent.setup();
    renderWithHost(<InfoButton statId="ortg" />);

    await user.click(screen.getByRole("button", { name: /about ortg/i }));
    expect(screen.getByRole("dialog")).toHaveTextContent(/offensive rating/i);
    expect(screen.getByRole("dialog")).toHaveTextContent(/why it.?s important/i);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps only one popover open and closes when clicking outside", async () => {
    const user = userEvent.setup();
    renderWithHost(
      <div>
        <InfoButton statId="ortg" />
        <InfoButton statId="drtg" />
        <button type="button">Outside</button>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: /about ortg/i }));
    expect(screen.getByRole("dialog")).toHaveTextContent(/offensive rating/i);

    await user.click(screen.getByRole("button", { name: /about drtg/i }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog")).toHaveTextContent(/defensive rating/i);

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens the column explanation without sorting the table", async () => {
    const user = userEvent.setup();
    renderWithHost(
      <SortTable
        columns={[
          { key: "name", label: "Player", left: true, infoId: "player" },
          { key: "pts", label: "PTS", infoId: "pts" },
        ]}
        rows={[
          { id: "a", name: "Alpha", pts: 4 },
          { id: "b", name: "Beta", pts: 18 },
        ]}
        defaultKey="pts"
        defaultDir="desc"
      />,
    );

    const rowsBefore = screen.getAllByRole("row").slice(1).map((row) => row.textContent);
    expect(rowsBefore[0]).toMatch(/Beta/);

    await user.click(screen.getByRole("button", { name: /about pts/i }));
    expect(screen.getByRole("dialog")).toHaveTextContent(/points/i);

    const rowsAfter = screen.getAllByRole("row").slice(1).map((row) => row.textContent);
    expect(rowsAfter[0]).toMatch(/Beta/);
  });
});
