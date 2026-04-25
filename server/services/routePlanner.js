import Station from '../models/Station.js'
import Line from '../models/Line.js'

class RoutePlanner {
  constructor() {
    this.stations = []
    this.lines = []
    this.adjacencyList = new Map()
  }

  async init() {
    this.stations = await Station.findAll()
    this.lines = await Line.findAll()
    await this.buildGraph()
  }

  async buildGraph() {
    for (const station of this.stations) {
      if (!this.adjacencyList.has(station.id)) {
        this.adjacencyList.set(station.id, [])
      }

      const lines = await Station.getStationLines(station.id)
      for (const line of lines) {
        const adjacent = await Station.getAdjacentStations(station.id, line.id)
        for (const adjStation of adjacent) {
          const edge = {
            station: adjStation.id,
            line: line.id,
            weight: 1
          }
          this.adjacencyList.get(station.id).push(edge)
        }
      }
    }
  }

  async planRoute(startId, endId) {
    if (startId === endId) {
      return { error: '起点和终点不能相同' }
    }

    const startStation = this.stations.find(s => s.id === startId)
    const endStation = this.stations.find(s => s.id === endId)

    if (!startStation || !endStation) {
      return { error: '站点不存在' }
    }

    const shortestPath = await this.findShortestPath(startId, endId)
    const leastTransfers = await this.findLeastTransfers(startId, endId)

    return {
      startStation,
      endStation,
      shortestPath: shortestPath ? await this.buildRouteDetail(shortestPath) : null,
      leastTransfers: leastTransfers ? await this.buildRouteDetail(leastTransfers) : null
    }
  }

  async findShortestPath(startId, endId) {
    const distances = new Map()
    const previous = new Map()
    const visited = new Set()
    const queue = new PriorityQueue()

    for (const station of this.stations) {
      distances.set(station.id, Infinity)
      previous.set(station.id, null)
    }
    distances.set(startId, 0)
    queue.enqueue(startId, 0)

    while (!queue.isEmpty()) {
      const current = queue.dequeue()

      if (current === endId) {
        return this.reconstructPath(previous, endId)
      }

      if (visited.has(current)) continue
      visited.add(current)

      const edges = this.adjacencyList.get(current) || []
      for (const edge of edges) {
        const next = edge.station
        if (visited.has(next)) continue

        const newDist = distances.get(current) + edge.weight
        if (newDist < distances.get(next)) {
          distances.set(next, newDist)
          previous.set(next, { station: current, line: edge.line })
          queue.enqueue(next, newDist)
        }
      }
    }

    return null
  }

  async findLeastTransfers(startId, endId) {
    const startLines = await Station.getStationLines(startId)
    const endLines = await Station.getStationLines(endId)

    for (const startLine of startLines) {
      for (const endLine of endLines) {
        if (startLine.id === endLine.id) {
          const stations = await Line.getLineWithStations(startLine.id)
          const startIdx = stations.findIndex(s => s.id === startId)
          const endIdx = stations.findIndex(s => s.id === endId)
          
          if (startIdx !== -1 && endIdx !== -1) {
            const path = []
            const step = startIdx < endIdx ? 1 : -1
            for (let i = startIdx; i !== endIdx + step; i += step) {
              const prevLine = path.length > 0 ? path[path.length - 1].line : null
              path.push({ 
                station: stations[i].id, 
                line: startLine.id,
                isTransfer: prevLine && prevLine !== startLine.id
              })
            }
            return path
          }
        }
      }
    }

    const bfsQueue = []
    const visited = new Set()

    for (const line of startLines) {
      bfsQueue.push({ 
        station: startId, 
        line: line.id, 
        transfers: 0,
        path: [{ station: startId, line: line.id, isTransfer: false }]
      })
    }

    while (bfsQueue.length > 0) {
      const current = bfsQueue.shift()
      const key = `${current.station}-${current.line}`

      if (visited.has(key)) continue
      visited.add(key)

      if (current.station === endId) {
        return current.path
      }

      const edges = this.adjacencyList.get(current.station) || []
      for (const edge of edges) {
        const isTransfer = edge.line !== current.line
        const newTransfers = current.transfers + (isTransfer ? 1 : 0)
        const newPath = [...current.path, { 
          station: edge.station, 
          line: edge.line,
          isTransfer
        }]

        bfsQueue.push({
          station: edge.station,
          line: edge.line,
          transfers: newTransfers,
          path: newPath
        })
      }
    }

    return null
  }

  reconstructPath(previous, endId) {
    const path = []
    let current = endId

    while (previous.get(current)) {
      const prev = previous.get(current)
      path.unshift({ 
        station: current, 
        line: prev.line,
        isTransfer: false
      })
      current = prev.station
    }

    if (path.length > 0) {
      const firstPrev = previous.get(path[0].station)
      path.unshift({ 
        station: current, 
        line: firstPrev?.line || null,
        isTransfer: false
      })
    }

    for (let i = 1; i < path.length; i++) {
      path[i].isTransfer = path[i].line !== path[i - 1].line
    }

    return path
  }

  async buildRouteDetail(path) {
    if (!path || path.length === 0) return null

    const stationMap = new Map(this.stations.map(s => [s.id, s]))
    const lineMap = new Map(this.lines.map(l => [l.id, l]))

    const segments = []
    let currentSegment = null

    for (let i = 0; i < path.length; i++) {
      const step = path[i]
      const station = stationMap.get(step.station)
      const line = lineMap.get(step.line)

      if (!currentSegment || step.isTransfer) {
        if (currentSegment) {
          segments.push(currentSegment)
        }
        currentSegment = {
          line: line,
          stations: [station],
          direction: ''
        }
      } else {
        currentSegment.stations.push(station)
      }
    }

    if (currentSegment) {
      segments.push(currentSegment)
    }

    const transferCount = segments.length - 1
    const totalStations = path.length - 1
    const estimatedDuration = totalStations * 2 + transferCount * 5

    return {
      segments,
      transferCount,
      totalStations,
      estimatedDuration,
      path: path.map(p => ({
        station: stationMap.get(p.station),
        line: lineMap.get(p.line),
        isTransfer: p.isTransfer
      }))
    }
  }
}

class PriorityQueue {
  constructor() {
    this.items = []
  }

  enqueue(element, priority) {
    this.items.push({ element, priority })
    this.items.sort((a, b) => a.priority - b.priority)
  }

  dequeue() {
    return this.items.shift()?.element
  }

  isEmpty() {
    return this.items.length === 0
  }
}

export default new RoutePlanner()
