import { createContext, useContext, type ReactNode } from "react";

export interface BoardCameraState {
  readonly zoom: number;
  /** True while wheel zoom is active — board uses CSS scale instead of re-rasterizing the SVG. */
  readonly interactiveZoom: boolean;
}

const defaultCamera: BoardCameraState = { zoom: 1, interactiveZoom: false };

const BoardCameraContext = createContext<BoardCameraState>(defaultCamera);

export function BoardCameraProvider({
  zoom,
  interactiveZoom,
  children,
}: {
  readonly zoom: number;
  readonly interactiveZoom: boolean;
  readonly children: ReactNode;
}) {
  return (
    <BoardCameraContext.Provider value={{ zoom, interactiveZoom }}>{children}</BoardCameraContext.Provider>
  );
}

export function useBoardCamera(): BoardCameraState {
  return useContext(BoardCameraContext);
}

/** Snap layout coordinates to the device pixel grid (sharper pan on retina). */
export function snapLayoutPx(value: number): number {
  if (typeof window === "undefined") {
    return value;
  }
  const dpr = window.devicePixelRatio || 1;
  return Math.round(value * dpr) / dpr;
}

/** Cap DPR used for SVG backing-store sizing (avoid huge canvases on 3× phones). */
export function boardRasterDpr(): number {
  if (typeof window === "undefined") {
    return 1;
  }
  return Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
}

/** SVG layout + backing-store multiplier when zoom is baked in (settled / sharp). */
export function boardRasterZoomScale(zoom: number, interactiveZoom: boolean): number {
  return interactiveZoom ? 1 : zoom;
}