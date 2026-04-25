import pool from '../config/database.js'

class Station {
  static async findAll() {
    const [rows] = await pool.execute(`
      SELECT * FROM stations ORDER BY id
    `)
    return rows
  }

  static async findById(id) {
    const [rows] = await pool.execute(`
      SELECT * FROM stations WHERE id = ?
    `, [id])
    return rows[0] || null
  }

  static async search(keyword) {
    const [rows] = await pool.execute(`
      SELECT * FROM stations 
      WHERE name LIKE ? OR pinyin LIKE ?
      ORDER BY id
    `, [`%${keyword}%`, `%${keyword}%`])
    return rows
  }

  static async getStationLines(stationId) {
    const [rows] = await pool.execute(`
      SELECT l.*, ls.is_transfer
      FROM metro_lines l
      JOIN line_stations ls ON l.id = ls.line_id
      WHERE ls.station_id = ?
    `, [stationId])
    return rows
  }

  static async getAdjacentStations(stationId, lineId) {
    const [rows] = await pool.execute(`
      WITH station_order AS (
        SELECT station_id, order_num 
        FROM line_stations 
        WHERE line_id = ?
      )
      SELECT s.*
      FROM line_stations ls
      JOIN stations s ON ls.station_id = s.id
      WHERE ls.line_id = ? AND (
        ls.order_num = (SELECT order_num + 1 FROM station_order WHERE station_id = ?)
        OR ls.order_num = (SELECT order_num - 1 FROM station_order WHERE station_id = ?)
      )
      ORDER BY ls.order_num
    `, [lineId, lineId, stationId, stationId])
    return rows
  }

  static async getTransferStations() {
    const [rows] = await pool.execute(`
      SELECT s.*, COUNT(ls.line_id) as line_count
      FROM stations s
      JOIN line_stations ls ON s.id = ls.station_id
      GROUP BY s.id
      HAVING COUNT(ls.line_id) > 1
      ORDER BY s.id
    `)
    return rows
  }
}

export default Station
