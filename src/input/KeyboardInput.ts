import { ACTIVE_KEY_BINDINGS } from './InputBindings';

/**
 * Tracks keyboard held, just-pressed, and just-released states
 * with automatic focus-loss clearing.
 */
export class KeyboardInput {
  private readonly held = new Set<string>();
  private readonly pressed = new Set<string>();
  private readonly released = new Set<string>();
  private preventGameplayDefaults = false;

  public setPreventGameplayDefaults(prevent: boolean): void {
    this.preventGameplayDefaults = prevent;
  }

  public handleKeyDown = (e: KeyboardEvent): void => {
    if (this.preventGameplayDefaults && e.code in ACTIVE_KEY_BINDINGS) {
      e.preventDefault();
    }

    if (!this.held.has(e.code)) {
      this.pressed.add(e.code);
    }
    this.held.add(e.code);
  };

  public handleKeyUp = (e: KeyboardEvent): void => {
    if (this.held.has(e.code)) {
      this.held.delete(e.code);
      this.released.add(e.code);
    }
  };

  public clearAll(): void {
    this.held.clear();
    this.pressed.clear();
    this.released.clear();
  }

  public consumeTransient(): void {
    this.pressed.clear();
    this.released.clear();
  }

  public getHeld(): ReadonlySet<string> {
    return this.held;
  }

  public getPressed(): ReadonlySet<string> {
    return this.pressed;
  }

  public getReleased(): ReadonlySet<string> {
    return this.released;
  }
}
