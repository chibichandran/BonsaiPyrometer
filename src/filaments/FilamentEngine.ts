import { SILENT_TERRACE_LAYOUT } from '@/environment/SilentTerraceLayout';
import type { FilamentNodeDefinition } from '@/environment/EnvironmentTypes';
import type { ThermalEngine } from '@/thermal/ThermalEngine';
import { FILAMENT_CONFIG } from './FilamentConfig';
import { computeStabilizationCommand } from './StabilizationController';
import type {
  ActiveFilamentColor,
  ConnectionAnimation,
  FilamentHudSnapshot,
  FilamentNodeRuntime,
  KilnEffectState,
  MatchStatistics,
  MatchingPhase,
} from './FilamentTypes';

export class FilamentEngine {
  private readonly nodes = new Map<string, FilamentNodeRuntime>();
  private readonly effects = new Map<string, KilnEffectState>();
  private readonly animations: ConnectionAnimation[] = [];

  private phase: MatchingPhase = 'IDLE';
  private sourceNodeId: string | null = null;
  private feedbackMessage: string | null = null;
  private feedbackIsError = false;
  private feedbackTimer = 0;

  private stats: MatchStatistics = this.createEmptyStats();
  private readonly nodeDefs: FilamentNodeDefinition[];
  private readonly kilnIds: string[];

  constructor(
    nodeDefs: FilamentNodeDefinition[] = SILENT_TERRACE_LAYOUT.filamentNodes,
    kilnIds: string[] = ['kiln-a', 'kiln-b'],
  ) {
    this.nodeDefs = nodeDefs;
    this.kilnIds = kilnIds;
    this.initNodes();
    this.initEffects();
  }

  private initNodes(): void {
    this.nodes.clear();
    for (const n of this.nodeDefs) {
      this.nodes.set(n.id, {
        id: n.id,
        kilnId: n.kilnId,
        color: n.color,
        symbol: n.symbol,
        position: { ...n.position },
        radius: n.radius,
        cooldownRemaining: 0,
        cooldownTotal: FILAMENT_CONFIG[n.color].cooldownDuration,
        available: n.initiallyAvailable,
      });
    }
  }

  private initEffects(): void {
    this.effects.clear();
    for (const id of this.kilnIds) {
      this.effects.set(id, {
        kilnId: id,
        mode: 'IDLE',
        remainingSeconds: 0,
      });
    }
  }

  private createEmptyStats(): MatchStatistics {
    return {
      evaluatedMatches: 0,
      successfulMatches: 0,
      incorrectMatches: 0,
      redMatches: 0,
      blueMatches: 0,
      yellowMatches: 0,
      currentStreak: 0,
      bestStreak: 0,
      accuracyPercent: null,
      lastMatchSummary: null,
    };
  }

  public reset(): void {
    this.initNodes();
    this.initEffects();
    this.animations.length = 0;
    this.phase = 'IDLE';
    this.sourceNodeId = null;
    this.feedbackMessage = null;
    this.feedbackIsError = false;
    this.feedbackTimer = 0;
    this.stats = this.createEmptyStats();
  }

  public cancelSelection(silent = false): void {
    if (this.sourceNodeId !== null) {
      this.sourceNodeId = null;
      this.phase = 'IDLE';
      if (!silent) {
        this.setFeedback('Connection cancelled.', false);
      }
    }
  }

  public readEffect(id: string): KilnEffectState {
    const effect = this.effects.get(id);
    if (!effect) throw new Error('Unknown filament kiln ' + id);
    return { ...effect };
  }

  public getNodes(): FilamentNodeRuntime[] {
    return Array.from(this.nodes.values());
  }

  public getNode(id: string): FilamentNodeRuntime | null {
    return this.nodes.get(id) ?? null;
  }

  public getSourceNodeId(): string | null {
    return this.sourceNodeId;
  }

  public getAnimations(): readonly ConnectionAnimation[] {
    return this.animations;
  }

  public selectNode(
    nodeId: string,
    thermal: ThermalEngine,
  ): { matched: boolean } {
    const node = this.nodes.get(nodeId);
    if (!node || !node.available) {
      this.setFeedback('Filament unavailable.', true);
      return { matched: false };
    }

    if (node.cooldownRemaining > 0) {
      this.setFeedback(
        `Filament ${node.id} recovering (${node.cooldownRemaining.toFixed(1)}s).`,
        true,
      );
      return { matched: false };
    }

    // First selection
    if (this.sourceNodeId === null) {
      this.sourceNodeId = node.id;
      this.phase = 'SOURCE_SELECTED';
      const colorName = FILAMENT_CONFIG[node.color].label;
      this.setFeedback(
        `${colorName} filament selected — Target: ${node.kilnId.toUpperCase()}`,
        false,
      );
      return { matched: false };
    }

    // Same node selected twice
    if (this.sourceNodeId === node.id) {
      this.setFeedback('Choose a different filament on the opposite kiln.', true);
      return { matched: false };
    }

    const source = this.nodes.get(this.sourceNodeId);
    if (!source) {
      this.sourceNodeId = null;
      this.phase = 'IDLE';
      return { matched: false };
    }

    // Incompatible color or same kiln
    if (source.color !== node.color || source.kilnId === node.kilnId) {
      this.stats.evaluatedMatches += 1;
      this.stats.incorrectMatches += 1;
      this.stats.currentStreak = 0;
      this.updateAccuracy();
      this.phase = 'INVALID_FEEDBACK';
      this.setFeedback('Filament colors do not match.', true);
      this.animations.push({
        from: source.position,
        to: node.position,
        colorHex: '#B83232',
        valid: false,
        elapsed: 0,
        duration: 0.45,
      });
      return { matched: false };
    }

    // Yellow stabilization range check (600-750°C)
    if (source.color === 'yellow') {
      const targetKiln = thermal.getKilnSnapshot(source.kilnId);
      const temp = targetKiln?.temperature ?? 25;
      if (
        temp < FILAMENT_CONFIG.yellow.activationMin ||
        temp > FILAMENT_CONFIG.yellow.activationMax
      ) {
        this.sourceNodeId = null;
        this.phase = 'IDLE';
        this.setFeedback(
          'Reach 600–750°C before stabilizing.',
          true,
        );
        return { matched: false };
      }
    }

    // Valid match!
    this.applyValidMatch(source, node, thermal);
    return { matched: true };
  }

  private applyValidMatch(
    source: FilamentNodeRuntime,
    second: FilamentNodeRuntime,
    thermal: ThermalEngine,
  ): void {
    const targetKilnId = source.kilnId;
    const color: ActiveFilamentColor = source.color;

    if (color === 'red') {
      thermal.applyCommand(targetKilnId, {
        type: 'HEAT',
        power: FILAMENT_CONFIG.red.power,
      });
      this.effects.set(targetKilnId, {
        kilnId: targetKilnId,
        mode: 'HEATING',
        remainingSeconds: FILAMENT_CONFIG.red.effectDuration,
      });
      this.stats.redMatches += 1;
      this.setFeedback(`Heating activated — ${targetKilnId.toUpperCase()}`, false);
    } else if (color === 'blue') {
      thermal.applyCommand(targetKilnId, {
        type: 'COOL',
        power: FILAMENT_CONFIG.blue.power,
      });
      this.effects.set(targetKilnId, {
        kilnId: targetKilnId,
        mode: 'COOLING',
        remainingSeconds: FILAMENT_CONFIG.blue.effectDuration,
      });
      this.stats.blueMatches += 1;
      this.setFeedback(`Cooling activated — ${targetKilnId.toUpperCase()}`, false);
    } else {
      const snap = thermal.getKilnSnapshot(targetKilnId);
      if (snap) {
        thermal.applyCommand(
          targetKilnId,
          computeStabilizationCommand(snap.temperature),
        );
      }
      this.effects.set(targetKilnId, {
        kilnId: targetKilnId,
        mode: 'STABILIZING',
        remainingSeconds: FILAMENT_CONFIG.yellow.effectDuration,
      });
      this.stats.yellowMatches += 1;
      this.setFeedback(
        `Stabilization active — Target ${FILAMENT_CONFIG.yellow.targetTemperature}°C`,
        false,
      );
    }

    // Cooldown on both nodes
    const cd = FILAMENT_CONFIG[color].cooldownDuration;
    source.cooldownRemaining = cd;
    second.cooldownRemaining = cd;

    // Stats
    this.stats.evaluatedMatches += 1;
    this.stats.successfulMatches += 1;
    this.stats.currentStreak += 1;
    this.stats.bestStreak = Math.max(
      this.stats.bestStreak,
      this.stats.currentStreak,
    );
    this.stats.lastMatchSummary = `${source.id} → ${second.id}`;
    this.updateAccuracy();

    // Animation
    this.animations.push({
      from: source.position,
      to: second.position,
      colorHex: FILAMENT_CONFIG[color].colorHex,
      valid: true,
      elapsed: 0,
      duration: FILAMENT_CONFIG.connectionAnimDuration,
    });

    this.sourceNodeId = null;
    this.phase = 'SUCCESS_FEEDBACK';
  }

  public update(dt: number, thermal: ThermalEngine): void {
    // 1. Update node cooldowns
    for (const node of this.nodes.values()) {
      if (node.cooldownRemaining > 0) {
        node.cooldownRemaining = Math.max(0, node.cooldownRemaining - dt);
      }
    }

    // 2. Update active kiln effects
    for (const eff of this.effects.values()) {
      if (eff.mode === 'IDLE') continue;

      eff.remainingSeconds = Math.max(0, eff.remainingSeconds - dt);
      if (eff.remainingSeconds <= 0) {
        eff.mode = 'IDLE';
        thermal.applyCommand(eff.kilnId, { type: 'STOP' });
      } else if (eff.mode === 'STABILIZING') {
        const snap = thermal.getKilnSnapshot(eff.kilnId);
        if (snap) {
          thermal.applyCommand(
            eff.kilnId,
            computeStabilizationCommand(snap.temperature),
          );
        }
      }
    }

    // 3. Update connection animations
    for (let i = this.animations.length - 1; i >= 0; i--) {
      this.animations[i].elapsed += dt;
      if (this.animations[i].elapsed >= this.animations[i].duration) {
        this.animations.splice(i, 1);
      }
    }

    // 4. Update feedback timer
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        this.feedbackMessage = null;
        if (
          this.phase === 'SUCCESS_FEEDBACK' ||
          this.phase === 'INVALID_FEEDBACK'
        ) {
          this.phase = this.sourceNodeId ? 'SOURCE_SELECTED' : 'IDLE';
        }
      }
    }
  }

  public getHudSnapshot(): FilamentHudSnapshot {
    const sourceNode = this.sourceNodeId
      ? this.nodes.get(this.sourceNodeId) ?? null
      : null;

    return {
      phase: this.phase,
      sourceNodeId: this.sourceNodeId,
      sourceColor: sourceNode?.color ?? null,
      targetKilnId: sourceNode?.kilnId ?? null,
      feedbackMessage: this.feedbackMessage,
      feedbackIsError: this.feedbackIsError,
      kilnAEffect: { ...this.effects.get('kiln-a')! },
      kilnBEffect: { ...this.effects.get('kiln-b')! },
      stats: { ...this.stats },
    };
  }

  private setFeedback(message: string, isError: boolean): void {
    this.feedbackMessage = message;
    this.feedbackIsError = isError;
    this.feedbackTimer = FILAMENT_CONFIG.feedbackDuration;
  }

  private updateAccuracy(): void {
    if (this.stats.evaluatedMatches === 0) {
      this.stats.accuracyPercent = null;
    } else {
      this.stats.accuracyPercent = Math.round(
        (this.stats.successfulMatches / this.stats.evaluatedMatches) * 100,
      );
    }
  }
}
