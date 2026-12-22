export interface TutorialObjective {
  id: string;
  stage: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  title: string;
  completed: boolean;
}

const OBJECTIVE_DEFS: Array<{ id: string; stage: TutorialObjective['stage']; title: string }> = [
  { id: 'obj-1', stage: 'A', title: 'Enter the terrace' },
  { id: 'obj-2', stage: 'A', title: 'Identify the central workstation' },
  { id: 'obj-3', stage: 'A', title: 'Move the pyrometer' },
  { id: 'obj-4', stage: 'A', title: 'Use precision movement' },
  { id: 'obj-5', stage: 'A', title: 'Approach Kiln A' },
  { id: 'obj-6', stage: 'A', title: 'Dock and inspect Kiln A' },
  { id: 'obj-7', stage: 'B', title: 'Locate the red filament' },
  { id: 'obj-8', stage: 'B', title: 'Select the first red node' },
  { id: 'obj-9', stage: 'B', title: 'Connect the matching red node' },
  { id: 'obj-10', stage: 'B', title: 'Observe the heating effect' },
  { id: 'obj-11', stage: 'B', title: 'Identify the cooling filament' },
  { id: 'obj-12', stage: 'B', title: 'Complete a blue match' },
  { id: 'obj-13', stage: 'C', title: 'Heat Kiln A into optimal range' },
  { id: 'obj-14', stage: 'C', title: 'Inspect the thermal graph' },
  { id: 'obj-15', stage: 'C', title: 'Stabilize Kiln A' },
  { id: 'obj-16', stage: 'C', title: 'Heat Kiln B' },
  { id: 'obj-17', stage: 'C', title: 'Stabilize Kiln B' },
  { id: 'obj-18', stage: 'C', title: 'Maintain safe thermal conditions' },
  { id: 'obj-19', stage: 'D', title: 'Inspect the supply reservoir' },
  { id: 'obj-20', stage: 'D', title: 'Load a ceramic core' },
  { id: 'obj-21', stage: 'D', title: 'Process the first core' },
  { id: 'obj-22', stage: 'D', title: 'Deliver the first finished core' },
  { id: 'obj-23', stage: 'D', title: 'Monitor both output chutes' },
  { id: 'obj-24', stage: 'E', title: 'Identify a growing branch knot' },
  { id: 'obj-25', stage: 'E', title: 'Activate the green filament' },
  { id: 'obj-26', stage: 'E', title: 'Prune the obstructing branch' },
  { id: 'obj-27', stage: 'E', title: 'Restore the blocked workstation' },
  { id: 'obj-28', stage: 'F', title: 'Produce five ceramic cores' },
  { id: 'obj-29', stage: 'F', title: 'Produce ten ceramic cores' },
  { id: 'obj-30', stage: 'F', title: 'Complete all twenty ceramic cores' },
];

export class TutorialObjectiveTracker {
  private objectives: TutorialObjective[] = [];
  private skipped = false;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.skipped = false;
    this.objectives = OBJECTIVE_DEFS.map((d) => ({ ...d, completed: false }));
  }

  public complete(id: string): void {
    const obj = this.objectives.find((o) => o.id === id);
    if (obj) obj.completed = true;
  }

  public skipTutorial(): void {
    this.skipped = true;
  }

  public isSkipped(): boolean {
    return this.skipped;
  }

  public getObjectives(): readonly TutorialObjective[] {
    return this.objectives;
  }

  public getCompletedCount(): number {
    return this.objectives.filter((o) => o.completed).length;
  }
}
