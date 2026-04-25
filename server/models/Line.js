import pool from '../config/database.js'

class Line {
  static async findAll() {
    const [rows] = await pool.execute(`
      SELECT * FROM metro_lines ORDER BY id
    `)
    return rows
  }

  static async findById(id) {
    const [rows] = await pool.execute(`
      SELECT * FROM metro_lines WHERE id = ?
    `, [id])
    return rows[0] || null
  }

  static async findByNumber(number) {
    const [rows] = await pool.execute(`
      SELECT * FROM metro_lines WHERE line_number = ?
    `, [number])
    return rows[0] || null
  }

  static async getLineWithStations(lineId) {
    const [rows] = await pool.execute(`
      SELECT 
        s.*,
        ls.order_num,
        ls.is_transfer
      FROM stations s
      JOIN line_stations ls ON s.id = ls.station_id
      WHERE ls.line_id = ?
      ORDER BY ls.order_num
    `, [lineId])
    return rows
  }
}

export default Line
