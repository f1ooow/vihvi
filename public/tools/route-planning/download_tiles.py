#!/usr/bin/env python3
"""
全国地图瓦片下载脚本
下载 OpenStreetMap 瓦片覆盖中国大陆区域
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

# 中国大陆边界框（稍微扩大一点）
CHINA_BOUNDS = {
    "min_lon": 73.0,
    "max_lon": 136.0,
    "min_lat": 17.0,
    "max_lat": 54.0,
}

# 输出目录
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__)) + "/tiles"

# 请求头（模拟浏览器）
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) TileDownloader/1.0",
    "Accept": "image/png,image/*",
    "Referer": "https://www.openstreetmap.org/",
}


def deg2num(lat_deg, lon_deg, zoom):
    """将经纬度转换为瓦片坐标"""
    lat_rad = math.radians(lat_deg)
    n = 2.0 ** zoom
    x = int((lon_deg + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return x, y


def get_tile_range(zoom, bounds):
    """获取指定缩放级别的瓦片范围"""
    min_x, max_y = deg2num(bounds["min_lat"], bounds["min_lon"], zoom)
    max_x, min_y = deg2num(bounds["max_lat"], bounds["max_lon"], zoom)
    return min_x, max_x, min_y, max_y


def download_tile(z, x, y, server_idx=0):
    """下载单个瓦片"""
    output_path = f"{OUTPUT_DIR}/{z}/{x}/{y}.png"

    # 如果文件已存在且大小合理，跳过
    if os.path.exists(output_path) and os.path.getsize(output_path) > 100:
        return "skip", z, x, y

    # 创建目录
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # 轮换服务器
    url = TILE_SERVERS[server_idx % len(TILE_SERVERS)].format(z=z, x=x, y=y)

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read()
            with open(output_path, "wb") as f:
                f.write(data)
        return "ok", z, x, y
    except Exception as e:
        return "error", z, x, y, str(e)


def estimate_tiles(zoom_range, bounds):
    """估算瓦片数量"""
    total = 0
    for z in zoom_range:
        min_x, max_x, min_y, max_y = get_tile_range(z, bounds)
        count = (max_x - min_x + 1) * (max_y - min_y + 1)
        total += count
        print(f"  Zoom {z}: {count:,} tiles (x: {min_x}-{max_x}, y: {min_y}-{max_y})")
    return total


def download_zoom_level(z, bounds, max_workers=4):
    """下载指定缩放级别的所有瓦片"""
    min_x, max_x, min_y, max_y = get_tile_range(z, bounds)
    total = (max_x - min_x + 1) * (max_y - min_y + 1)

    print(f"\n[Zoom {z}] 下载 {total:,} 个瓦片...")

    tasks = []
    for x in range(min_x, max_x + 1):
        for y in range(min_y, max_y + 1):
            tasks.append((z, x, y))

    downloaded = 0
    skipped = 0
    errors = 0

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(download_tile, z, x, y, i): (z, x, y)
                   for i, (z, x, y) in enumerate(tasks)}

        for future in as_completed(futures):
            result = future.result()
            if result[0] == "ok":
                downloaded += 1
            elif result[0] == "skip":
                skipped += 1
            else:
                errors += 1

            done = downloaded + skipped + errors
            if done % 100 == 0 or done == total:
                pct = done / total * 100
                print(f"  进度: {done:,}/{total:,} ({pct:.1f}%) - 下载:{downloaded} 跳过:{skipped} 错误:{errors}", end="\r")

            # 限速：每100个瓦片暂停一下
            if downloaded > 0 and downloaded % 100 == 0:
                time.sleep(0.5)

    print(f"\n  完成: 下载 {downloaded}, 跳过 {skipped}, 错误 {errors}")
    return downloaded, skipped, errors


def main():
    print("=" * 50)
    print("全国地图瓦片下载器")
    print("=" * 50)

    # 默认下载 zoom 3-10
    zoom_start = 3
    zoom_end = 10
    auto_confirm = False

    # 解析参数
    args = sys.argv[1:]
    if "-y" in args or "--yes" in args:
        auto_confirm = True
        args = [a for a in args if a not in ("-y", "--yes")]

    if len(args) >= 2:
        zoom_start = int(args[0])
        zoom_end = int(args[1])

    zoom_range = range(zoom_start, zoom_end + 1)

    print(f"\n下载范围: Zoom {zoom_start}-{zoom_end}")
    print(f"区域: 中国大陆 ({CHINA_BOUNDS['min_lon']}-{CHINA_BOUNDS['max_lon']}E, "
          f"{CHINA_BOUNDS['min_lat']}-{CHINA_BOUNDS['max_lat']}N)")
    print(f"\n瓦片数量估算:")

    total_tiles = estimate_tiles(zoom_range, CHINA_BOUNDS)
    print(f"\n总计: {total_tiles:,} 个瓦片")
    print(f"预计大小: ~{total_tiles * 15 / 1024:.0f} MB (按平均 15KB/瓦片估算)")

    if not auto_confirm:
        confirm = input("\n确认开始下载? (y/n): ")
        if confirm.lower() != "y":
            print("已取消")
            return
    else:
        print("\n自动确认模式，开始下载...")

    print("\n开始下载...")
    start_time = time.time()

    total_downloaded = 0
    total_skipped = 0
    total_errors = 0

    for z in zoom_range:
        d, s, e = download_zoom_level(z, CHINA_BOUNDS, max_workers=4)
        total_downloaded += d
        total_skipped += s
        total_errors += e

    elapsed = time.time() - start_time
    print(f"\n{'=' * 50}")
    print(f"下载完成!")
    print(f"总计: 下载 {total_downloaded:,}, 跳过 {total_skipped:,}, 错误 {total_errors:,}")
    print(f"耗时: {elapsed / 60:.1f} 分钟")
    print(f"{'=' * 50}")


if __name__ == "__main__":
    main()
