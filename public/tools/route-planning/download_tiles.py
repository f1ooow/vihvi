#!/usr/bin/env python3
"""
离线地图瓦片下载脚本 - 漳州区域（物流路线规划系统）
下载漳州周边区域的 OpenStreetMap 瓦片用于离线使用
"""

import os
import math
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

# 配置
TILES_DIR = os.path.join(os.path.dirname(__file__), 'tiles')
TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

# 漳州区域边界（经纬度）- 覆盖漳州市及周边
ZHANGZHOU_BOUNDS = {
    'min_lat': 24.3,
    'max_lat': 24.7,
    'min_lon': 117.4,
    'max_lon': 118.0
}

# 缩放级别范围（城市到街道级别）
MIN_ZOOM = 10
MAX_ZOOM = 15

# 请求头（OSM 要求 User-Agent）
HEADERS = {
    'User-Agent': 'ColdChainLogisticsSimulator/1.0 (Educational Purpose)'
}


def lat_lon_to_tile(lat, lon, zoom):
    """将经纬度转换为瓦片坐标"""
    n = 2 ** zoom
    x = int((lon + 180.0) / 360.0 * n)
    lat_rad = math.radians(lat)
    y = int((1.0 - math.log(math.tan(lat_rad) + 1.0 / math.cos(lat_rad)) / math.pi) / 2.0 * n)
    return x, y


def get_tile_range(bounds, zoom):
    """获取指定区域在指定缩放级别下的瓦片范围"""
    x_min, y_max = lat_lon_to_tile(bounds['min_lat'], bounds['min_lon'], zoom)
    x_max, y_min = lat_lon_to_tile(bounds['max_lat'], bounds['max_lon'], zoom)
    return {
        'x_min': max(0, x_min),
        'x_max': min(2**zoom - 1, x_max),
        'y_min': max(0, y_min),
        'y_max': min(2**zoom - 1, y_max)
    }


def download_tile(z, x, y):
    """下载单个瓦片"""
    url = TILE_URL.format(z=z, x=x, y=y)
    tile_path = os.path.join(TILES_DIR, str(z), str(x), f'{y}.png')

    # 如果文件已存在，跳过
    if os.path.exists(tile_path):
        return f"跳过 {z}/{x}/{y} (已存在)"

    # 创建目录
    os.makedirs(os.path.dirname(tile_path), exist_ok=True)

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as response:
            with open(tile_path, 'wb') as f:
                f.write(response.read())
        return f"下载 {z}/{x}/{y}"
    except Exception as e:
        return f"失败 {z}/{x}/{y}: {e}"


def count_tiles():
    """统计需要下载的瓦片总数"""
    total = 0
    for zoom in range(MIN_ZOOM, MAX_ZOOM + 1):
        tile_range = get_tile_range(ZHANGZHOU_BOUNDS, zoom)
        count = (tile_range['x_max'] - tile_range['x_min'] + 1) * \
                (tile_range['y_max'] - tile_range['y_min'] + 1)
        print(f"  Zoom {zoom}: {count} 瓦片 "
              f"(x: {tile_range['x_min']}-{tile_range['x_max']}, "
              f"y: {tile_range['y_min']}-{tile_range['y_max']})")
        total += count
    return total


def main():
    print("=" * 50)
    print("漳州区域离线地图瓦片下载工具")
    print("=" * 50)
    print(f"\n目标目录: {TILES_DIR}")
    print(f"区域: 漳州 (lat: {ZHANGZHOU_BOUNDS['min_lat']}-{ZHANGZHOU_BOUNDS['max_lat']}, "
          f"lon: {ZHANGZHOU_BOUNDS['min_lon']}-{ZHANGZHOU_BOUNDS['max_lon']})")
    print(f"缩放级别: {MIN_ZOOM}-{MAX_ZOOM}")
    print("\n瓦片统计:")

    total_tiles = count_tiles()
    print(f"\n总计需下载: {total_tiles} 个瓦片")
    print(f"预估大小: {total_tiles * 20 / 1024:.1f} MB (按每瓦片20KB估算)")

    print("\n开始下载...")
    print("注意: 为遵守 OSM 使用政策，下载速度有限制")
    print("-" * 50)

    # 创建下载任务列表
    tasks = []
    for zoom in range(MIN_ZOOM, MAX_ZOOM + 1):
        tile_range = get_tile_range(ZHANGZHOU_BOUNDS, zoom)
        for x in range(tile_range['x_min'], tile_range['x_max'] + 1):
            for y in range(tile_range['y_min'], tile_range['y_max'] + 1):
                tasks.append((zoom, x, y))

    # 使用线程池下载（限制并发数以遵守 OSM 政策）
    completed = 0
    failed = 0
    skipped = 0

    with ThreadPoolExecutor(max_workers=2) as executor:
        futures = {executor.submit(download_tile, z, x, y): (z, x, y) for z, x, y in tasks}

        for future in as_completed(futures):
            result = future.result()
            completed += 1

            if "失败" in result:
                failed += 1
            elif "跳过" in result:
                skipped += 1

            # 每100个瓦片显示进度
            if completed % 100 == 0 or completed == len(tasks):
                print(f"进度: {completed}/{len(tasks)} "
                      f"({completed/len(tasks)*100:.1f}%) "
                      f"- 跳过: {skipped}, 失败: {failed}")

            # 添加延迟以遵守 OSM 使用政策
            time.sleep(0.05)

    print("-" * 50)
    print(f"下载完成!")
    print(f"  成功: {completed - failed - skipped}")
    print(f"  跳过: {skipped}")
    print(f"  失败: {failed}")

    # 计算实际大小
    total_size = 0
    for root, dirs, files in os.walk(TILES_DIR):
        for file in files:
            if file.endswith('.png'):
                total_size += os.path.getsize(os.path.join(root, file))

    print(f"\n实际磁盘占用: {total_size / 1024 / 1024:.1f} MB")


if __name__ == '__main__':
    main()
