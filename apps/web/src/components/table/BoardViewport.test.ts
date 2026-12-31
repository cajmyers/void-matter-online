import { describe, expect, it } from "vitest";
import { heightFitCamera } from "./BoardViewport";

describe("heightFitCamera", () => {
  it("scales to fill viewport height with padding and centres", () => {
    const boardHeight = 400;
    const camera = heightFitCamera(800, 600, 500, boardHeight);
    expect(camera.zoom).toBeCloseTo((600 - 24) / boardHeight);
    expect(camera.pan.y).toBeCloseTo(12);
    expect(camera.pan.x).toBeCloseTo((800 - 500 * camera.zoom) / 2);
  });

  it("clamps zoom to configured bounds", () => {
    const tiny = heightFitCamera(800, 600, 100, 10_000);
    expect(tiny.zoom).toBe(0.45);
    const huge = heightFitCamera(800, 600, 100, 50);
    expect(huge.zoom).toBe(1.8);
  });
});