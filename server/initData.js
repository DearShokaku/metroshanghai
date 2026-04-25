import pool from './config/database.js'

const linesData = [
  { line_number: '1', name: '1号线', color: '#E3002A', start_station: '莘庄', end_station: '富锦路' },
  { line_number: '2', name: '2号线', color: '#00A850', start_station: '徐泾东', end_station: '浦东国际机场' },
  { line_number: '3', name: '3号线', color: '#FCD000', start_station: '上海南站', end_station: '江杨北路' },
  { line_number: '4', name: '4号线', color: '#6C3A8C', start_station: '宜山路', end_station: '宜山路' },
  { line_number: '5', name: '5号线', color: '#9B4DCA', start_station: '莘庄', end_station: '奉贤新城' },
  { line_number: '6', name: '6号线', color: '#CF0485', start_station: '港城路', end_station: '东方体育中心' },
  { line_number: '7', name: '7号线', color: '#FF6900', start_station: '美兰湖', end_station: '花木路' },
  { line_number: '8', name: '8号线', color: '#0074C4', start_station: '市光路', end_station: '沈杜公路' },
  { line_number: '9', name: '9号线', color: '#6CCFF4', start_station: '松江南站', end_station: '曹路' },
  { line_number: '10', name: '10号线', color: '#C1996A', start_station: '虹桥火车站', end_station: '基隆路' },
  { line_number: '11', name: '11号线', color: '#701B60', start_station: '花桥', end_station: '迪士尼' },
  { line_number: '12', name: '12号线', color: '#009944', start_station: '七莘路', end_station: '金海路' },
  { line_number: '13', name: '13号线', color: '#F38A8A', start_station: '金运路', end_station: '张江路' },
  { line_number: '14', name: '14号线', color: '#699D1A', start_station: '封浜', end_station: '桂桥路' },
  { line_number: '15', name: '15号线', color: '#838383', start_station: '顾村公园', end_station: '紫竹高新区' },
  { line_number: '16', name: '16号线', color: '#32C5FF', start_station: '龙阳路', end_station: '滴水湖' },
  { line_number: '17', name: '17号线', color: '#B86234', start_station: '虹桥火车站', end_station: '东方绿舟' },
  { line_number: '18', name: '18号线', color: '#D86EAB', start_station: '长江南路', end_station: '航头' }
]

const stationsData = [
  { name: '人民广场', pinyin: 'renminguangchang', english_name: "People's Square" },
  { name: '徐家汇', pinyin: 'xujiahui', english_name: 'Xujiahui' },
  { name: '静安寺', pinyin: 'jingansi', english_name: "Jing'an Temple" },
  { name: '南京东路', pinyin: 'nanjingdonglu', english_name: 'East Nanjing Road' },
  { name: '陆家嘴', pinyin: 'lujiazui', english_name: 'Lujiazui' },
  { name: '世纪大道', pinyin: 'shijidadao', english_name: 'Century Avenue' },
  { name: '上海火车站', pinyin: 'shanghaihuochezhan', english_name: 'Shanghai Railway Station' },
  { name: '虹桥火车站', pinyin: 'hongqiaohuochezhan', english_name: 'Hongqiao Railway Station' },
  { name: '浦东国际机场', pinyin: 'pudongguojijichang', english_name: 'Pudong International Airport' },
  { name: '莘庄', pinyin: 'xinzhuang', english_name: 'Xinzhuang' },
  { name: '宜山路', pinyin: 'yishanlu', english_name: 'Yishan Road' },
  { name: '中山公园', pinyin: 'zhongshangongyuan', english_name: 'Zhongshan Park' },
  { name: '龙阳路', pinyin: 'longyanglu', english_name: 'Longyang Road' },
  { name: '世纪公园', pinyin: 'shijigongyuan', english_name: 'Century Park' },
  { name: '张江高科', pinyin: 'zhangjianggaoke', english_name: 'Zhangjiang Hi-Tech Park' },
  { name: '花木路', pinyin: 'huamulu', english_name: 'Huamu Road' },
  { name: '南京西路', pinyin: 'nanjingxilu', english_name: 'West Nanjing Road' },
  { name: '黄陂南路', pinyin: 'huangpinanlu', english_name: 'South Huangpi Road' },
  { name: '大世界', pinyin: 'dashijie', english_name: 'Dashijie' },
  { name: '老西门', pinyin: 'laoximen', english_name: 'Laoximen' },
  { name: '豫园', pinyin: 'yuyuan', english_name: 'Yuyuan Garden' },
  { name: '徐泾东', pinyin: 'xujingdong', english_name: 'East Xujing' },
  { name: '虹桥2号航站楼', pinyin: 'hongqiao2haohangzhanlou', english_name: 'Hongqiao T2' },
  { name: '淞虹路', pinyin: 'songhonglu', english_name: 'Songhong Road' },
  { name: '北新泾', pinyin: 'beixinjing', english_name: 'Beixinjing' },
  { name: '威宁路', pinyin: 'weininglu', english_name: 'Weining Road' },
  { name: '娄山关路', pinyin: 'loushanguanlu', english_name: 'Loushanguan Road' },
  { name: '江苏路', pinyin: 'jiangsuilu', english_name: 'Jiangsu Road' },
  { name: '东昌路', pinyin: 'dongchanglu', english_name: 'Dongchang Road' },
  { name: '上海科技馆', pinyin: 'shanghaikejiguan', english_name: 'Shanghai Science and Technology Museum' },
  { name: '金科路', pinyin: 'jinkelu', english_name: 'Jinke Road' },
  { name: '广兰路', pinyin: 'guanglanlu', english_name: 'Guanglan Road' },
  { name: '唐镇', pinyin: 'tangzhen', english_name: 'Tangzhen' },
  { name: '创新中路', pinyin: 'chuangxinzhonglu', english_name: 'Middle Chuangxin Road' },
  { name: '华夏东路', pinyin: 'huaxiadonglu', english_name: 'East Huaxia Road' },
  { name: '凌空路', pinyin: 'lingkonglu', english_name: 'Lingkong Road' },
  { name: '远东大道', pinyin: 'yuandongdadao', english_name: 'Yuandong Avenue' },
  { name: '海天三路', pinyin: 'haitiansanlu', english_name: 'Haitian Third Road' }
]

async function initData() {
  console.log('开始初始化数据...')

  try {
    const [existingLines] = await pool.execute('SELECT COUNT(*) as count FROM metro_lines')
    if (existingLines[0].count > 1) {
      console.log('数据已存在，跳过初始化')
      await pool.end()
      return
    }

    console.log('清空已有数据...')
    await pool.execute('DELETE FROM transfers')
    await pool.execute('DELETE FROM line_stations')
    await pool.execute('DELETE FROM stations')
    await pool.execute('DELETE FROM metro_lines')
    console.log('已清空数据')

    console.log('插入线路数据...')
    for (const line of linesData) {
      await pool.execute(
        'INSERT INTO metro_lines (line_number, name, color, start_station, end_station) VALUES (?, ?, ?, ?, ?)',
        [line.line_number, line.name, line.color, line.start_station, line.end_station]
      )
    }
    console.log(`已插入 ${linesData.length} 条线路数据`)

    console.log('插入站点数据...')
    for (const station of stationsData) {
      await pool.execute(
        'INSERT INTO stations (name, pinyin, english_name) VALUES (?, ?, ?)',
        [station.name, station.pinyin, station.english_name]
      )
    }
    console.log(`已插入 ${stationsData.length} 条站点数据`)

    console.log('插入线路-站点关联数据...')
    const line2Stations = [
      '徐泾东', '虹桥火车站', '虹桥2号航站楼', '淞虹路', '北新泾', 
      '威宁路', '娄山关路', '江苏路', '静安寺', '南京西路', 
      '人民广场', '南京东路', '陆家嘴', '东昌路', '世纪大道', 
      '上海科技馆', '世纪公园', '龙阳路', '张江高科', '金科路', 
      '广兰路', '唐镇', '创新中路', '华夏东路', '凌空路', 
      '远东大道', '海天三路', '浦东国际机场'
    ]

    const [line2Result] = await pool.execute('SELECT id FROM metro_lines WHERE line_number = ?', ['2'])
    const line2Id = line2Result[0].id

    for (let i = 0; i < line2Stations.length; i++) {
      const [stationResult] = await pool.execute('SELECT id FROM stations WHERE name = ?', [line2Stations[i]])
      if (stationResult.length > 0) {
        const isTransfer = ['世纪大道', '人民广场', '南京东路', '静安寺', '南京西路', '江苏路', '龙阳路', '张江高科', '虹桥火车站'].includes(line2Stations[i])
        await pool.execute(
          'INSERT INTO line_stations (line_id, station_id, order_num, is_transfer) VALUES (?, ?, ?, ?)',
          [line2Id, stationResult[0].id, i + 1, isTransfer ? 1 : 0]
        )
      }
    }
    console.log('已插入2号线线路-站点关联数据')

    const line1Stations = ['莘庄', '宜山路', '中山公园', '江苏路', '静安寺', '南京西路', '人民广场', '上海火车站', '南京东路']
    const [line1Result] = await pool.execute('SELECT id FROM metro_lines WHERE line_number = ?', ['1'])
    const line1Id = line1Result[0].id

    for (let i = 0; i < line1Stations.length; i++) {
      const [stationResult] = await pool.execute('SELECT id FROM stations WHERE name = ?', [line1Stations[i]])
      if (stationResult.length > 0) {
        const isTransfer = ['人民广场', '上海火车站', '南京东路', '静安寺', '南京西路', '江苏路', '宜山路', '中山公园', '莘庄'].includes(line1Stations[i])
        await pool.execute(
          'INSERT INTO line_stations (line_id, station_id, order_num, is_transfer) VALUES (?, ?, ?, ?)',
          [line1Id, stationResult[0].id, i + 1, isTransfer ? 1 : 0]
        )
      }
    }
    console.log('已插入1号线线路-站点关联数据')

    const line4Stations = ['宜山路', '中山公园', '江苏路', '静安寺', '上海火车站', '人民广场', '南京东路', '世纪大道']
    const [line4Result] = await pool.execute('SELECT id FROM metro_lines WHERE line_number = ?', ['4'])
    const line4Id = line4Result[0].id

    for (let i = 0; i < line4Stations.length; i++) {
      const [stationResult] = await pool.execute('SELECT id FROM stations WHERE name = ?', [line4Stations[i]])
      if (stationResult.length > 0) {
        const isTransfer = ['世纪大道', '人民广场', '上海火车站', '静安寺', '江苏路', '宜山路', '中山公园'].includes(line4Stations[i])
        await pool.execute(
          'INSERT INTO line_stations (line_id, station_id, order_num, is_transfer) VALUES (?, ?, ?, ?)',
          [line4Id, stationResult[0].id, i + 1, isTransfer ? 1 : 0]
        )
      }
    }
    console.log('已插入4号线线路-站点关联数据')

    console.log('插入换乘关系数据...')
    const stationIds = {}
    const lineIds = {}

    for (const station of stationsData) {
      const [result] = await pool.execute('SELECT id FROM stations WHERE name = ?', [station.name])
      if (result.length > 0) {
        stationIds[station.name] = result[0].id
      }
    }

    for (const line of linesData) {
      const [result] = await pool.execute('SELECT id FROM metro_lines WHERE line_number = ?', [line.line_number])
      if (result.length > 0) {
        lineIds[line.line_number] = result[0].id
      }
    }

    const transfers = [
      { station: '人民广场', from: '1', to: '2' },
      { station: '人民广场', from: '2', to: '1' },
      { station: '世纪大道', from: '2', to: '4' },
      { station: '世纪大道', from: '4', to: '2' },
      { station: '静安寺', from: '2', to: '7' },
      { station: '静安寺', from: '7', to: '2' },
      { station: '南京西路', from: '2', to: '12' },
      { station: '南京西路', from: '12', to: '2' },
      { station: '南京东路', from: '1', to: '2' },
      { station: '南京东路', from: '2', to: '1' },
      { station: '南京东路', from: '2', to: '10' },
      { station: '南京东路', from: '10', to: '2' },
      { station: '江苏路', from: '2', to: '11' },
      { station: '江苏路', from: '11', to: '2' },
      { station: '宜山路', from: '3', to: '4' },
      { station: '宜山路', from: '4', to: '3' },
      { station: '宜山路', from: '3', to: '9' },
      { station: '宜山路', from: '9', to: '3' },
      { station: '中山公园', from: '2', to: '3' },
      { station: '中山公园', from: '3', to: '2' },
      { station: '中山公园', from: '2', to: '4' },
      { station: '中山公园', from: '4', to: '2' },
      { station: '虹桥火车站', from: '2', to: '10' },
      { station: '虹桥火车站', from: '10', to: '2' },
      { station: '虹桥火车站', from: '2', to: '17' },
      { station: '虹桥火车站', from: '17', to: '2' },
      { station: '龙阳路', from: '2', to: '7' },
      { station: '龙阳路', from: '7', to: '2' },
      { station: '龙阳路', from: '2', to: '16' },
      { station: '龙阳路', from: '16', to: '2' },
      { station: '张江高科', from: '2', to: '13' },
      { station: '张江高科', from: '13', to: '2' },
      { station: '上海火车站', from: '1', to: '3' },
      { station: '上海火车站', from: '3', to: '1' },
      { station: '上海火车站', from: '1', to: '4' },
      { station: '上海火车站', from: '4', to: '1' },
      { station: '莘庄', from: '1', to: '5' },
      { station: '莘庄', from: '5', to: '1' }
    ]

    for (const transfer of transfers) {
      const stationId = stationIds[transfer.station]
      const fromLineId = lineIds[transfer.from]
      const toLineId = lineIds[transfer.to]

      if (stationId && fromLineId && toLineId) {
        await pool.execute(
          'INSERT INTO transfers (station_id, from_line_id, to_line_id, walk_time) VALUES (?, ?, ?, ?)',
          [stationId, fromLineId, toLineId, 3]
        )
      }
    }
    console.log(`已插入 ${transfers.length} 条换乘关系数据`)

    console.log('数据初始化完成！')
    
  } catch (error) {
    console.error('初始化数据失败:', error)
  } finally {
    await pool.end()
  }
}

initData()
