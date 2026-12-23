export type TennisPhase = 'ready' | 'playing' | 'point' | 'over'
export type TennisBall = { x: number; z: number; h: number }

/** Small, frame-rate independent arcade tennis rally model. */
export class Tennis {
  player = 0
  cpu = 0
  ball: TennisBall = { x: 0, z: 0, h: 0 }
  rally = 0
  points: [number, number] = [0, 0]
  phase: TennisPhase = 'ready'
  winner: 0 | 1 | null = null

  private vx = 0
  private vz = 0
  private bounced = false
  private aiDelay = 0
  private serveSide: 0 | 1 = 0
  private elapsed = 0

  score(): [string, string] {
    const [a, b] = this.points
    if (a >= 3 && b >= 3) {
      if (a === b) return ['40', '40']
      if (a === b + 1) return ['AD', '40']
      if (b === a + 1) return ['40', 'AD']
    }
    if (this.phase === 'over') return a > b ? ['WIN', ''] : ['', 'WIN']
    const labels = ['0', '15', '30', '40']
    return [labels[Math.min(a, 3)], labels[Math.min(b, 3)]]
  }

  serve(): void {
    if (this.phase === 'over' || this.phase === 'playing') return
    this.phase = 'playing'
    this.winner = null
    this.rally = 0
    this.bounced = false
    this.cpu = 0
    this.player = this.serveSide === 0 ? -0.18 : 0.18
    this.ball = { x: this.player, z: 0.04, h: 0.12 }
    // A reliable underhand arcade serve; shot variation starts on returns.
    this.launch(-this.player, 1)
  }

  reset(): void {
    this.player = 0
    this.cpu = 0
    this.ball = { x: 0, z: 0, h: 0 }
    this.rally = 0
    this.points = [0, 0]
    this.phase = 'ready'
    this.winner = null
    this.vx = this.vz = 0
    this.bounced = false
    this.aiDelay = this.elapsed = 0
    this.serveSide = 0
  }

  step(dt: number, target: number): void {
    const d = Math.min(Math.max(dt, 0), 0.05)
    if (this.phase !== 'playing' || d === 0) return

    this.player = this.moveToward(this.player, this.clamp(target), 2.8 * d)
    this.aiDelay = Math.max(0, this.aiDelay - d)
    if (this.vz > 0 && this.aiDelay === 0) {
      const readAhead = this.clamp(this.ball.x + this.vx * (1 - this.elapsed))
      this.cpu = this.moveToward(this.cpu, readAhead, 1.38 * d)
    }

    // Continuous, piecewise parabolic flight. The first 72% ends at
    // the grass, followed by a shorter arc to the receiving racket.
    const advance = Math.min(d * Math.abs(this.vz), 1 - this.elapsed)
    this.elapsed += advance
    this.ball.z += advance * Math.sign(this.vz) * 0.92
    this.ball.x += this.vx * advance
    this.bounced = this.elapsed >= 0.72
    const t = this.bounced ? (this.elapsed - 0.72) / 0.28 : this.elapsed / 0.72
    this.ball.h = this.bounced
      ? 0.085 * t + 0.22 * t * (1 - t)
      : 0.085 * (1 - t) + 0.49 * t * (1 - t)
    // A racket can return the ball only after its single grass bounce.
    if (this.elapsed >= 1 && this.ball.z <= 0.045 && this.vz < 0) {
      if (Math.abs(this.ball.x - this.player) <= 0.24) this.hit(0, this.player)
      else this.award(1)
    } else if (this.elapsed >= 1 && this.ball.z >= 0.955 && this.vz > 0) {
      if (Math.abs(this.ball.x - this.cpu) <= 0.24) this.hit(1, this.cpu)
      else this.award(0)
    }
  }

  private hit(side: 0 | 1, racketX: number): void {
    const offset = this.clamp((this.ball.x - racketX) / 0.24)
    const aim = side === 1 ? (Math.random() * 2 - 1) * 0.87 : offset * 0.94
    this.rally += 1
    this.launch(aim, side === 0 ? 1 : -1)
  }

  private launch(aim: number, toward: number): void {
    this.elapsed = 0
    this.vz = toward * Math.min(1.55, 0.94 + this.rally * 0.045)
    this.vx = aim - this.ball.x
    this.ball.z = toward > 0 ? 0.04 : 0.96
    this.ball.h = 0.085
    this.aiDelay = 0.32 + Math.random() * 0.14
    this.bounced = false
  }

  private award(side: 0 | 1): void {
    this.winner = side
    this.points[side] += 1
    if (
      this.points[side] >= 4 &&
      this.points[side] - this.points[1 - side] >= 2
    ) {
      this.phase = 'over'
    } else {
      this.phase = 'point'
    }
    this.serveSide = this.serveSide === 0 ? 1 : 0
  }

  private clamp(n: number): number {
    return Math.max(-1, Math.min(1, n))
  }
  private moveToward(from: number, to: number, amount: number): number {
    return from + Math.max(-amount, Math.min(amount, to - from))
  }
}
