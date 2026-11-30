import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { WakingNotice } from "./WakingNotice";

describe("WakingNotice", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("should show waking notice when loading takes over three seconds", () => {
    render(<WakingNotice isLoading />);

    act(() => vi.advanceTimersByTime(3000));

    expect(screen.getByText(/Waking up the server/)).toBeTruthy();
  });

  it("should not show waking notice before three seconds", () => {
    render(<WakingNotice isLoading />);

    act(() => vi.advanceTimersByTime(2999));

    expect(screen.queryByText(/Waking up the server/)).toBeNull();
  });

  it("should hide waking notice once loading finishes", () => {
    const { rerender } = render(<WakingNotice isLoading />);
    act(() => vi.advanceTimersByTime(3000));

    rerender(<WakingNotice isLoading={false} />);

    expect(screen.queryByText(/Waking up the server/)).toBeNull();
  });
});
