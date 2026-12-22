import { ASPECT_RATIO, CANVAS_HEIGHT, CANVAS_WIDTH } from '@/config/constants';
import type { CanvasDimensions, Point2D } from '@/types/game';

/**
 * Manages the HTML5 Canvas 2D context, responsive 16:9 scaling,
 * high-DPI support, and screen-to-canvas coordinate conversion.
 */
export class CanvasManager {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly container: HTMLElement;
  private dimensions: CanvasDimensions;
  private resizeObserver: ResizeObserver | null = null;
  private onResizeCallback: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, container: HTMLElement) {
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Failed to acquire 2D rendering context.');
    }

    this.canvas = canvas;
    this.ctx = context;
    this.container = container;
    this.dimensions = {
      logicalWidth: CANVAS_WIDTH,
      logicalHeight: CANVAS_HEIGHT,
      displayWidth: CANVAS_WIDTH,
      displayHeight: CANVAS_HEIGHT,
      dpr: window.devicePixelRatio || 1,
      scale: 1,
    };

    this.updateDimensions();
    this.attachListeners();
  }

  public getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  public getDimensions(): CanvasDimensions {
    return { ...this.dimensions };
  }

  public setOnResize(callback: (() => void) | null): void {
    this.onResizeCallback = callback;
  }

  public updateDimensions(): void {
    const rect = this.container.getBoundingClientRect();
    const availableWidth = Math.max(1, rect.width);
    const availableHeight = Math.max(1, rect.height);

    let displayWidth = availableWidth;
    let displayHeight = displayWidth / ASPECT_RATIO;

    if (displayHeight > availableHeight) {
      displayHeight = availableHeight;
      displayWidth = displayHeight * ASPECT_RATIO;
    }

    displayWidth = Math.floor(displayWidth);
    displayHeight = Math.floor(displayHeight);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${displayWidth}px`;
    this.canvas.style.height = `${displayHeight}px`;

    this.canvas.width = Math.round(CANVAS_WIDTH * dpr);
    this.canvas.height = Math.round(CANVAS_HEIGHT * dpr);

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.dimensions = {
      logicalWidth: CANVAS_WIDTH,
      logicalHeight: CANVAS_HEIGHT,
      displayWidth,
      displayHeight,
      dpr,
      scale: displayWidth / CANVAS_WIDTH,
    };

    this.onResizeCallback?.();
  }

  /**
   * Converts browser client coordinates to logical 1280x720 canvas coordinates.
   */
  public screenToCanvas(clientX: number, clientY: number): Point2D {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { x: 0, y: 0 };
    }

    const x = ((clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    return { x, y };
  }

  private attachListeners(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateDimensions();
      });
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', this.handleWindowResize);
    }
  }

  private readonly handleWindowResize = (): void => {
    this.updateDimensions();
  };

  public destroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    } else {
      window.removeEventListener('resize', this.handleWindowResize);
    }
    this.onResizeCallback = null;
  }
}
