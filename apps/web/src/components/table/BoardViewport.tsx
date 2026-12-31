import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { BoardCameraProvider, snapLayoutPx } from "./boardCameraContext";
import styles from "./BoardViewport.module.css";

const minZoom = 0.45;
const maxZoom = 1.8;
const defaultZoom = 1;
const viewportFitPadding = 12;
/** Wheel / trackpad sensitivity; lower = slower zoom. */
const zoomWheelSensitivity = 0.0021;
/** After the last wheel tick, re-rasterize the map at `zoom` for sharp HiDPI pixels. */
const zoomRasterSettleMs = 140;

interface CameraState {
  readonly pan: { readonly x: number; readonly y: number };
  readonly zoom: number;
}

export interface BoardViewportProps {
  readonly children: ReactNode;
  readonly initialPan?: { readonly x: number; readonly y: number };
  /** Wheel zoom is enabled while the pointer is inside this region (defaults to the viewport). */
  readonly wheelRegionRef?: RefObject<HTMLElement | null>;
}

function pointerInRect(clientX: number, clientY: number, rect: DOMRectReadOnly): boolean {
  return (
    clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
  );
}

function clampZoom(zoom: number): number {
  return Math.min(maxZoom, Math.max(minZoom, zoom));
}

/** Scale the map so its intrinsic height fills the viewport (centred horizontally). */
export function heightFitCamera(
  viewportWidth: number,
  viewportHeight: number,
  boardWidth: number,
  boardHeight: number,
): CameraState {
  if (boardHeight <= 0 || viewportHeight <= 0) {
    return { zoom: defaultZoom, pan: { x: 0, y: 0 } };
  }
  const zoom = clampZoom((viewportHeight - viewportFitPadding * 2) / boardHeight);
  const scaledW = boardWidth * zoom;
  const scaledH = boardHeight * zoom;
  return {
    zoom,
    pan: {
      x: (viewportWidth - scaledW) / 2,
      y: (viewportHeight - scaledH) / 2,
    },
  };
}

/** Pan and zoom wrapper for the play-table board (`implementation-plan.md` §5.3). */
export function BoardViewport({ children, initialPan, wheelRegionRef }: BoardViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState<CameraState>(() => ({
    zoom: defaultZoom,
    pan: initialPan ?? { x: 0, y: 0 },
  }));
  const userAdjustedCamera = useRef(initialPan !== undefined);
  const [dragging, setDragging] = useState(false);
  const [interactiveZoom, setInteractiveZoom] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const zoomSettleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleZoomRaster = useCallback(() => {
    if (zoomSettleTimer.current !== null) {
      clearTimeout(zoomSettleTimer.current);
    }
    setInteractiveZoom(true);
    zoomSettleTimer.current = setTimeout(() => {
      zoomSettleTimer.current = null;
      setInteractiveZoom(false);
    }, zoomRasterSettleMs);
  }, []);

  useEffect(() => {
    return () => {
      if (zoomSettleTimer.current !== null) {
        clearTimeout(zoomSettleTimer.current);
      }
    };
  }, []);

  const applyHeightFit = useCallback(() => {
    if (initialPan !== undefined || userAdjustedCamera.current) {
      return;
    }
    const viewport = viewportRef.current;
    const board = boardRef.current;
    if (!viewport || !board || board.offsetHeight === 0) {
      return;
    }
    setCamera((current) => {
      const layoutScale = interactiveZoom ? 1 : current.zoom;
      const intrinsicW = board.offsetWidth / layoutScale;
      const intrinsicH = board.offsetHeight / layoutScale;
      return heightFitCamera(viewport.clientWidth, viewport.clientHeight, intrinsicW, intrinsicH);
    });
  }, [initialPan, interactiveZoom]);

  useLayoutEffect(() => {
    applyHeightFit();
    const board = boardRef.current;
    if (!board || initialPan !== undefined) {
      return;
    }
    const observer = new ResizeObserver(() => applyHeightFit());
    observer.observe(board);
    return () => observer.disconnect();
  }, [applyHeightFit, initialPan]);

  useEffect(() => {
    if (initialPan !== undefined) {
      return;
    }
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const observer = new ResizeObserver(() => applyHeightFit());
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [applyHeightFit, initialPan]);

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const region = wheelRegionRef?.current ?? viewport;
      if (!pointerInRect(event.clientX, event.clientY, region.getBoundingClientRect())) return;

      const target = event.target;
      if (target instanceof Element && target.closest("[data-block-board-wheel]")) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      userAdjustedCamera.current = true;
      scheduleZoomRaster();

      const rect = viewport.getBoundingClientRect();
      /** Focal point: pointer position in viewport space (works even if the wheel target is a sibling layer). */
      const cx = event.clientX - rect.left;
      const cy = event.clientY - rect.top;
      const factor = Math.exp(-event.deltaY * zoomWheelSensitivity);

      setCamera((current) => {
        const nextZoom = clampZoom(current.zoom * factor);
        if (nextZoom === current.zoom) return current;

        const wx = (cx - current.pan.x) / current.zoom;
        const wy = (cy - current.pan.y) / current.zoom;

        return {
          zoom: nextZoom,
          pan: {
            x: cx - wx * nextZoom,
            y: cy - wy * nextZoom,
          },
        };
      });
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => window.removeEventListener("wheel", onWheel, { capture: true });
  }, [scheduleZoomRaster, wheelRegionRef]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      const target = event.target;
      if (target instanceof Element && target.closest("[data-ship-badge]")) {
        return;
      }
      event.preventDefault();
      userAdjustedCamera.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragOrigin.current = { x: event.clientX, y: event.clientY, panX: camera.pan.x, panY: camera.pan.y };
      setDragging(true);
    },
    [camera.pan.x, camera.pan.y],
  );

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = event.clientX - dragOrigin.current.x;
    const dy = event.clientY - dragOrigin.current.y;
    setCamera((current) => ({
      ...current,
      pan: { x: dragOrigin.current.panX + dx, y: dragOrigin.current.panY + dy },
    }));
  }, [dragging]);

  const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  }, []);

  const { pan, zoom } = camera;
  const panX = snapLayoutPx(pan.x);
  const panY = snapLayoutPx(pan.y);
  const cameraScale = interactiveZoom ? zoom : 1;

  return (
    <div
      ref={viewportRef}
      className={dragging ? `${styles.viewport} ${styles.viewportDragging}` : styles.viewport}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="presentation"
    >
      <div
        ref={boardRef}
        className={styles.cameraLayer}
        style={{
          transform: `translate3d(${panX}px, ${panY}px, 0) scale(${cameraScale})`,
          transformOrigin: "0 0",
        }}
      >
        <BoardCameraProvider zoom={zoom} interactiveZoom={interactiveZoom}>
          {children}
        </BoardCameraProvider>
      </div>
    </div>
  );
}