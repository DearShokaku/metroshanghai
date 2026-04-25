-- 创建数据库
CREATE DATABASE IF NOT EXISTS metroshanghai 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

USE metroshanghai;

-- 线路表 (将lines改为metro_lines，避免MySQL保留字冲突)
CREATE TABLE IF NOT EXISTS metro_lines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  line_number VARCHAR(20) NOT NULL COMMENT '线路编号，如 1, 2, 10, 11 等',
  name VARCHAR(50) NOT NULL COMMENT '线路名称，如 1号线, 2号线',
  color VARCHAR(20) NOT NULL DEFAULT '#333333' COMMENT '线路颜色（十六进制）',
  start_station VARCHAR(100) COMMENT '起点站',
  end_station VARCHAR(100) COMMENT '终点站',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_line_number (line_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地铁线路表';

-- 站点表
CREATE TABLE IF NOT EXISTS stations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '站点名称',
  pinyin VARCHAR(150) COMMENT '站点拼音，用于搜索',
  english_name VARCHAR(200) COMMENT '英文名称',
  longitude DECIMAL(10, 7) COMMENT '经度',
  latitude DECIMAL(10, 7) COMMENT '纬度',
  description TEXT COMMENT '站点描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name),
  INDEX idx_pinyin (pinyin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地铁站点表';

-- 线路-站点关联表
CREATE TABLE IF NOT EXISTS line_stations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  line_id INT NOT NULL COMMENT '线路ID',
  station_id INT NOT NULL COMMENT '站点ID',
  order_num INT NOT NULL COMMENT '在该线路中的顺序',
  is_transfer TINYINT(1) DEFAULT 0 COMMENT '是否为换乘站',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (line_id) REFERENCES metro_lines(id) ON DELETE CASCADE,
  FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
  UNIQUE KEY uk_line_station (line_id, station_id),
  INDEX idx_order (line_id, order_num)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='线路站点关联表';

-- 换乘关系表（可选，用于优化换乘查询）
CREATE TABLE IF NOT EXISTS transfers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  station_id INT NOT NULL COMMENT '换乘站ID',
  from_line_id INT NOT NULL COMMENT '从哪条线',
  to_line_id INT NOT NULL COMMENT '转到哪条线',
  walk_time INT DEFAULT 3 COMMENT '步行换乘时间（分钟）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
  FOREIGN KEY (from_line_id) REFERENCES metro_lines(id) ON DELETE CASCADE,
  FOREIGN KEY (to_line_id) REFERENCES metro_lines(id) ON DELETE CASCADE,
  UNIQUE KEY uk_transfer (station_id, from_line_id, to_line_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='换乘关系表';
