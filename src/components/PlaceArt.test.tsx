import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlaceArt } from "./PlaceArt";

function photoOf(container: HTMLElement) {
  return container.querySelector("img");
}

describe("PlaceArt", () => {
  it("should show a room photo for a place", () => {
    const { container } = render(<PlaceArt placeId="p1" />);

    expect(photoOf(container)?.getAttribute("src")).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
  });

  it("should show the same photo for the same place every time", () => {
    const first = photoOf(render(<PlaceArt placeId="canal-loft" />).container)?.getAttribute("src");

    const second = photoOf(render(<PlaceArt placeId="canal-loft" />).container)?.getAttribute("src");

    expect(second).toBe(first);
  });

  it("should fall back to the gradient when the photo fails to load", () => {
    const { container } = render(<PlaceArt placeId="p1" />);

    fireEvent.error(photoOf(container)!);

    expect(photoOf(container)).toBeNull();
  });
});
