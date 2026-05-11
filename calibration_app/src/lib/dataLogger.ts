// Data logging for BCI calibration

export interface CursorPosition {
  x: number
  y: number
  t: number  // timestamp relative to session start
}

export interface ActionEvent {
  type: 'click' | 'hover_select' | 'path_drawn'
  timestamp: number
  x: number
  y: number
  activity: string
  hit: boolean
  trajectory: CursorPosition[]  // cursor path leading to this action
  target?: {
    x: number
    y: number
    size?: number
  }
  metadata?: any
}

class DataLogger {
  private actions: ActionEvent[] = []
  private sessionStart: number = Date.now()
  private trajectoryBuffer: CursorPosition[] = []
  private isTracking: boolean = false

  // Start tracking cursor for an activity
  startTracking() {
    this.isTracking = true
    this.trajectoryBuffer = []
  }

  // Log cursor position (call frequently during activities)
  logCursorPosition(x: number, y: number) {
    if (!this.isTracking) return
    
    this.trajectoryBuffer.push({
      x,
      y,
      t: Date.now() - this.sessionStart
    })
    
    // Keep buffer reasonable (last 500 points max)
    if (this.trajectoryBuffer.length > 500) {
      this.trajectoryBuffer = this.trajectoryBuffer.slice(-500)
    }
  }

  // Log a click action with its trajectory
  logClick(x: number, y: number, activity: string, hit: boolean, target?: { x: number, y: number, size?: number }, metadata?: any) {
    const trajectory = [...this.trajectoryBuffer]
    this.trajectoryBuffer = []  // Reset for next action
    
    this.actions.push({
      type: 'click',
      timestamp: Date.now() - this.sessionStart,
      x,
      y,
      activity,
      hit,
      trajectory,
      target,
      metadata
    })
  }

  // Log a hover-select action with its trajectory
  logHoverSelect(x: number, y: number, activity: string, target?: { x: number, y: number, size?: number }, metadata?: any) {
    const trajectory = [...this.trajectoryBuffer]
    this.trajectoryBuffer = []
    
    this.actions.push({
      type: 'hover_select',
      timestamp: Date.now() - this.sessionStart,
      x,
      y,
      activity,
      hit: true,
      trajectory,
      target,
      metadata
    })
  }

  // Log a completed path drawing
  logPathDrawn(activity: string, path: CursorPosition[], metadata?: any) {
    this.actions.push({
      type: 'path_drawn',
      timestamp: Date.now() - this.sessionStart,
      x: path[path.length - 1]?.x || 0,
      y: path[path.length - 1]?.y || 0,
      activity,
      hit: true,
      trajectory: path,
      metadata
    })
  }

  stopTracking() {
    this.isTracking = false
  }

  getActions() {
    return this.actions
  }

  getSummary() {
    // Only count clicks and hover_selects for hits/misses (not path_drawn)
    const clickActions = this.actions.filter(a => a.type === 'click' || a.type === 'hover_select')
    const hits = clickActions.filter(a => a.hit).length
    const misses = clickActions.filter(a => !a.hit).length
    const pathsDrawn = this.actions.filter(a => a.type === 'path_drawn').length
    const totalTrajectoryPoints = this.actions.reduce((sum, a) => sum + a.trajectory.length, 0)
    
    return { 
      totalActions: this.actions.length,
      hits, 
      misses,
      pathsDrawn,
      totalTrajectoryPoints,
      avgPointsPerAction: this.actions.length > 0 ? Math.round(totalTrajectoryPoints / this.actions.length) : 0
    }
  }

  exportAsJSON() {
    return JSON.stringify({
      sessionStart: new Date(this.sessionStart).toISOString(),
      duration: Date.now() - this.sessionStart,
      summary: this.getSummary(),
      actions: this.actions
    }, null, 2)
  }

  exportAsCSV() {
    // Main actions CSV
    const headers = ['action_id', 'type', 'timestamp_ms', 'x', 'y', 'activity', 'hit', 'target_x', 'target_y', 'target_size', 'trajectory_points']
    const rows = this.actions.map((a, i) => [
      i,
      a.type,
      a.timestamp,
      a.x,
      a.y,
      a.activity,
      a.hit,
      a.target?.x || '',
      a.target?.y || '',
      a.target?.size || '',
      a.trajectory.length
    ])
    
    // Trajectory data as separate section
    const trajectoryHeaders = ['action_id', 'point_index', 'x', 'y', 'timestamp_ms']
    const trajectoryRows: (string | number)[][] = []
    this.actions.forEach((a, actionId) => {
      a.trajectory.forEach((p, pointIdx) => {
        trajectoryRows.push([actionId, pointIdx, p.x, p.y, p.t])
      })
    })
    
    return [
      '# ACTIONS',
      headers.join(','),
      ...rows.map(row => row.join(',')),
      '',
      '# TRAJECTORIES',
      trajectoryHeaders.join(','),
      ...trajectoryRows.map(row => row.join(','))
    ].join('\n')
  }

  reset() {
    this.actions = []
    this.trajectoryBuffer = []
    this.sessionStart = Date.now()
    this.isTracking = false
  }
}

export const dataLogger = new DataLogger()
