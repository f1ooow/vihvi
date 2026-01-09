#!/usr/bin/env python3
"""
下载10个城市的地图瓦片
确保每个城市区域的瓦片完整
"""

import os
import math
import urllib.request
import time
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

# 瓦片服务器（使用 CartoDB 代替 OSM，避免被封锁）
TILE_SERVERS = [
    "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    "https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
]

# 10个城市配置 (中心点 lat, lon, 名称)
# radius 已根据实际数据文件中客户点坐标范围调整
CITIES = {
    "zhangzhou": {"center": [24.45, 117.65], "name": "漳州", "radius": 0.45},
    "beijing": {"center": [39.9, 116.4], "name": "北京", "radius": 0.4},
    "shanghai": {"center": [31.16, 121.54], "name": "上海", "radius": 0.45},
    "guangzhou": {"center": [23.10, 113.33], "name": "广州", "radius": 0.45},
    "shenzhen": {"center": [22.50, 114.10], "name": "深圳", "radius": 0.60},
    "hangzhou": {"center": [30.22, 120.18], "name": "杭州", "radius": 0.40},
    "chengdu": {"center": [30.66, 104.06], "name": "成都", "radius": 0.30},
    "wuhan": {"center": [30.59, 114.30], "name": "武汉", "radius": 0.35},
    "xian": {"center": [34.27, 108.94], "name": "西安", "radius": 0.35},
    "chongqing": {"center": [29.56, 106.55], "name": "重庆", "radius": 0.35},
}

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__)) + "/tiles"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) TileDownloader/1.0",
    "Accept": "image/png,image/*",
    "Referer": "https://www.openstreetmap.org/",
}


def deg2num(lat_deg, lon_deg, zoom):
    lat_rad = math.radians(lat_deg)
    n = 2.0 ** zoom
    x = int((lon_deg + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return x, y


def get_city_bounds(city_config):
    lat, lon = city_config["center"]
    r = city_config["radius"]
    return {
        "min_lat": lat - r,
        "max_lat": lat + r,
        "min_lon": lon - r,
        "max_lon": lon + r,
    }


def get_tile_range(zoom, bounds):
    min_x, max_y = deg2num(bounds["min_lat"], bounds["min_lon"], zoom)
    max_x, min_y = deg2num(bounds["max_lat"], bounds["max_lon"], zoom)
    return min_x, max_x, min_y, max_y


def download_tile(z, x, y, server_idx=0):
    output_path = f"{OUTPUT_DIR}/{z}/{x}/{y}.png"

    # 检查是否已存在有效瓦片（大于1KB即认为有效，空白区域瓦片也可能很小）
    if os.path.exists(output_path) and os.path.getsize(output_path) > 1000:
        return "skip", z, x, y

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    url = TILE_SERVERS[server_idx % len(TILE_SERVERS)].format(z=z, x=x, y=y)

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read()
            # 只检查是否包含blocked关键词（错误图片特征）
            if b"Blocked" in data or b"blocked" in data:
                return "error", z, x, y, "检测到blocked内容"
            # 检查是否是有效的PNG文件
            if not data.startswith(b'\x89PNG'):
                return "error", z, x, y, "非PNG文件"
            with open(output_path, "wb") as f:
                f.write(data)
        return "ok", z, x, y
    except Exception as e:
        return "error", z, x, y, str(e)


def download_city(city_key, city_config, zoom_range, max_workers=4):
    bounds = get_city_bounds(city_config)
    print(f"\n{'='*50}")
    print(f"下载城市: {city_config['name']} ({city_key})")
    print(f"范围: {bounds['min_lat']:.2f}-{bounds['max_lat']:.2f}N, {bounds['min_lon']:.2f}-{bounds['max_lon']:.2f}E")

    total_downloaded = 0
    total_skipped = 0
    total_errors = 0

    for z in zoom_range:
        min_x, max_x, min_y, max_y = get_tile_range(z, bounds)
        tiles = [(z, x, y) for x in range(min_x, max_x + 1) for y in range(min_y, max_y + 1)]
        total = len(tiles)

        print(f"  Zoom {z}: {total} 个瓦片 (x: {min_x}-{max_x}, y: {min_y}-{max_y})")

        downloaded = skipped = errors = 0

        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = {executor.submit(download_tile, z, x, y, i): (z, x, y)
                      for i, (z, x, y) in enumerate(tiles)}

            for future in as_completed(futures):
                result = future.result()
                if result[0] == "ok":
                    downloaded += 1
                elif result[0] == "skip":
                    skipped += 1
                else:
                    errors += 1

                done = downloaded + skipped + errors
                if done % 50 == 0 or done == total:
                    print(f"    进度: {done}/{total} (下载:{downloaded} 跳过:{skipped} 错误:{errors})", end="\r")

                if downloaded > 0 and downloaded % 50 == 0:
                    time.sleep(0.3)

        print(f"    Zoom {z} 完成: 下载 {downloaded}, 跳过 {skipped}, 错误 {errors}        ")
        total_downloaded += downloaded
        total_skipped += skipped
        total_errors += errors

    return total_downloaded, total_skipped, total_errors


def main():
    print("=" * 50)
    print("10城市地图瓦片下载器")
    print("=" * 50)

    # 默认下载 zoom 8-12
    zoom_start = 8
    zoom_end = 12

    args = [a for a in sys.argv[1:] if a not in ("-y", "--yes")]
    if len(args) >= 2:
        zoom_start = int(args[0])
        zoom_end = int(args[1])

    zoom_range = range(zoom_start, zoom_end + 1)

    print(f"\n下载范围: Zoom {zoom_start}-{zoom_end}")
    print(f"城市列表: {', '.join(c['name'] for c in CITIES.values())}")

    if "-y" not in sys.argv and "--yes" not in sys.argv:
        confirm = input("\n确认开始下载? (y/n): ")
        if confirm.lower() != "y":
            print("已取消")
            return
    else:
        print("\n自动确认模式")

    print("\n开始下载...")
    start_time = time.time()

    grand_total = {"downloaded": 0, "skipped": 0, "errors": 0}

    for city_key, city_config in CITIES.items():
        d, s, e = download_city(city_key, city_config, zoom_range)
        grand_total["downloaded"] += d
        grand_total["skipped"] += s
        grand_total["errors"] += e

    elapsed = time.time() - start_time
    print(f"\n{'='*50}")
    print(f"全部完成!")
    print(f"总计: 下载 {grand_total['downloaded']:,}, 跳过 {grand_total['skipped']:,}, 错误 {grand_total['errors']:,}")
    print(f"耗时: {elapsed / 60:.1f} 分钟")
    print("=" * 50)


if __name__ == "__main__":
    main()
