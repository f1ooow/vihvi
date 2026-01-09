#!/usr/bin/env python3
"""
高德地图离线瓦片下载脚本
下载范围：全国底图 (zoom 3-8) + 10城市区域 (zoom 9-11)
"""

import os
import math
import urllib.request
import time
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

# 高德地图瓦片服务器
TILE_SERVERS = [
    "https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    "https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    "https://webrd03.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    "https://webrd04.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
]

# 中国区域边界
CHINA_BOUNDS = {
    "min_lat": 18.0,
    "max_lat": 54.0,
    "min_lon": 73.0,
    "max_lon": 135.0,
}

# 10个城市配置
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

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tiles")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    "Accept": "image/png,image/*",
    "Referer": "https://www.amap.com/",
}


def deg2num(lat_deg, lon_deg, zoom):
    """经纬度转瓦片坐标"""
    lat_rad = math.radians(lat_deg)
    n = 2.0 ** zoom
    x = int((lon_deg + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return x, y


def get_tile_range(zoom, bounds):
    """获取边界对应的瓦片范围"""
    min_x, max_y = deg2num(bounds["min_lat"], bounds["min_lon"], zoom)
    max_x, min_y = deg2num(bounds["max_lat"], bounds["max_lon"], zoom)
    return min_x, max_x, min_y, max_y


def get_city_bounds(city_config):
    """获取城市边界"""
    lat, lon = city_config["center"]
    r = city_config["radius"]
    return {
        "min_lat": lat - r,
        "max_lat": lat + r,
        "min_lon": lon - r,
        "max_lon": lon + r,
    }


def download_tile(z, x, y, server_idx=0):
    """下载单个瓦片"""
    output_path = f"{OUTPUT_DIR}/{z}/{x}/{y}.png"

    # 跳过已存在的有效瓦片
    if os.path.exists(output_path) and os.path.getsize(output_path) > 500:
        return "skip", z, x, y

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    url = TILE_SERVERS[server_idx % len(TILE_SERVERS)].format(z=z, x=x, y=y)

    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read()
            if not data.startswith(b'\x89PNG'):
                return "error", z, x, y, "非PNG文件"
            with open(output_path, "wb") as f:
                f.write(data)
        return "ok", z, x, y
    except Exception as e:
        return "error", z, x, y, str(e)


def download_region(name, bounds, zoom_range, max_workers=6):
    """下载指定区域的瓦片"""
    print(f"\n{'='*50}")
    print(f"下载区域: {name}")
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
                if done % 100 == 0 or done == total:
                    print(f"    进度: {done}/{total} (下载:{downloaded} 跳过:{skipped} 错误:{errors})", end="\r")

                # 限速：每下载50个瓦片暂停0.2秒
                if downloaded > 0 and downloaded % 50 == 0:
                    time.sleep(0.2)

        print(f"    Zoom {z} 完成: 下载 {downloaded}, 跳过 {skipped}, 错误 {errors}        ")
        total_downloaded += downloaded
        total_skipped += skipped
        total_errors += errors

    return total_downloaded, total_skipped, total_errors


def estimate_tiles():
    """估算瓦片总数"""
    # 全国 zoom 3-8
    national_count = 0
    for z in range(3, 9):
        min_x, max_x, min_y, max_y = get_tile_range(z, CHINA_BOUNDS)
        national_count += (max_x - min_x + 1) * (max_y - min_y + 1)

    # 10城市 zoom 9-11
    city_count = 0
    for city_config in CITIES.values():
        bounds = get_city_bounds(city_config)
        for z in range(9, 12):
            min_x, max_x, min_y, max_y = get_tile_range(z, bounds)
            city_count += (max_x - min_x + 1) * (max_y - min_y + 1)

    return national_count, city_count


def main():
    print("=" * 50)
    print("高德地图离线瓦片下载器")
    print("=" * 50)

    national_count, city_count = estimate_tiles()
    total_count = national_count + city_count

    print(f"\n下载计划:")
    print(f"  1. 全国底图 (zoom 3-8): ~{national_count:,} 瓦片")
    print(f"  2. 10城市详图 (zoom 9-11): ~{city_count:,} 瓦片")
    print(f"  总计: ~{total_count:,} 瓦片")
    print(f"  预估大小: {total_count * 20 / 1024:.1f} MB")
    print(f"\n输出目录: {OUTPUT_DIR}")

    if "-y" not in sys.argv and "--yes" not in sys.argv:
        confirm = input("\n确认开始下载? (y/n): ")
        if confirm.lower() != "y":
            print("已取消")
            return
    else:
        print("\n自动确认模式")

    start_time = time.time()
    grand_total = {"downloaded": 0, "skipped": 0, "errors": 0}

    # 1. 下载全国底图 (zoom 3-8)
    d, s, e = download_region("全国底图", CHINA_BOUNDS, range(3, 9))
    grand_total["downloaded"] += d
    grand_total["skipped"] += s
    grand_total["errors"] += e

    # 2. 下载10城市详图 (zoom 9-11)
    for city_key, city_config in CITIES.items():
        bounds = get_city_bounds(city_config)
        d, s, e = download_region(city_config["name"], bounds, range(9, 12))
        grand_total["downloaded"] += d
        grand_total["skipped"] += s
        grand_total["errors"] += e

    elapsed = time.time() - start_time

    # 统计实际文件大小
    total_size = 0
    file_count = 0
    for root, dirs, files in os.walk(OUTPUT_DIR):
        for f in files:
            if f.endswith('.png'):
                total_size += os.path.getsize(os.path.join(root, f))
                file_count += 1

    print(f"\n{'='*50}")
    print(f"下载完成!")
    print(f"统计:")
    print(f"  新下载: {grand_total['downloaded']:,}")
    print(f"  已跳过: {grand_total['skipped']:,}")
    print(f"  失败: {grand_total['errors']:,}")
    print(f"  瓦片总数: {file_count:,}")
    print(f"  磁盘占用: {total_size / 1024 / 1024:.1f} MB")
    print(f"  耗时: {elapsed / 60:.1f} 分钟")
    print("=" * 50)


if __name__ == "__main__":
    main()
