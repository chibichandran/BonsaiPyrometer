export class ChuteBalancer {
  private ratioA = 50; // 0 to 100%
  private accumulator = 0;

  public reset(): void {
    this.ratioA = 50;
    this.accumulator = 0;
  }

  public shiftTowardA(step = 10): void {
    this.ratioA = Math.min(100, this.ratioA + step);
  }

  public shiftTowardB(step = 10): void {
    this.ratioA = Math.max(0, this.ratioA - step);
  }

  public getRatioA(): number {
    return this.ratioA;
  }

  public getRatioB(): number {
    return 100 - this.ratioA;
  }

  public nextChute(): 'A' | 'B' {
    this.accumulator += this.ratioA;
    if (this.accumulator >= 100) {
      this.accumulator -= 100;
      return 'A';
    }
    return 'B';
  }

  public static getImbalancePercent(chuteA: number, chuteB: number): number {
    return (Math.abs(chuteA - chuteB) / Math.max(1, chuteA + chuteB)) * 100;
  }

  public static isWithinBalanceLimit(chuteA: number, chuteB: number): boolean {
    return ChuteBalancer.getImbalancePercent(chuteA, chuteB) <= 10;
  }
}
