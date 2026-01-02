#!/usr/bin/env python3
"""
下载漳州地区的 OpenStreetMap 瓦片供离线使用
瓦片将保存到 public/tiles/ 目录
"""

import os
import math
import urllib.request
import time
import sys
import random

# 漳州地区边界 (大致范围)
BOUNDS = {
    'min_lat': 24.35,
    'max_lat': 24.65,
    'min_lon': 117.50,
    'max_lon': 117.85
}

# 下载的 zoom 级别
ZOOM_LEVELS = [12, 13, 14, 15, 16]

# 输出目录
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'public', 'tiles')

# OSM 瓦片服务器
TILE_SERVERS = [
    'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
    'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
    'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
]

# 重试配置
MAX_RETRIES = 3  # 单个瓦片最大重试次数
RETRY_DELAY = 1.0  # 重试前等待时间（秒）
MAX_RETRY_ROUNDS = 5  # 失败瓦片最大重试轮数

def lat_lon_to_tile(lat, lon, zoom):
    """将经纬度转换为瓦片坐标"""
    lat_rad = math.radians(lat)
    n = 2.0 ** zoom
    x = int((lon + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return x, y

def get_tile_range(zoom):
    """获取指定 zoom 级别下需要下载的瓦片范围"""
    min_x, max_y = lat_lon_to_tile(BOUNDS['min_lat'], BOUNDS['min_lon'], zoom)
    max_x, min_y = lat_lon_to_tile(BOUNDS['max_lat'], BOUNDS['max_lon'], zoom)
    return min_x, max_x, min_y, max_y

def download_tile(z, x, y, output_path, retry_count=0):
    """下载单个瓦片，支持重试"""
    if os.path.exists(output_path):
        return True, 'skipped'

    # 随机选择服务器，避免集中请求同一个
    server = random.choice(TILE_SERVERS)
    url = server.format(z=z, x=x, y=y)

    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Educational Tile Downloader/1.0'
        }
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=30) as response:
            with open(output_path, 'wb') as f:
                f.write(response.read())
        return True, 'downloaded'
    except Exception as e:
        if retry_count < MAX_RETRIES:
            # 重试前等待，时间随重试次数增加
            wait_time = RETRY_DELAY * (retry_count + 1)
            time.sleep(wait_time)
            return download_tile(z, x, y, output_path, retry_count + 1)
        return False, str(e)

def main():
    print("=" * 60)
    print("漳州地区离线瓦片下载器")
    print("=" * 60)
    print(f"区域: {BOUNDS}")
    print(f"Zoom 级别: {ZOOM_LEVELS}")
    print(f"输出目录: {OUTPUT_DIR}")
    print(f"单瓦片重试次数: {MAX_RETRIES}")
    print(f"失败瓦片重试轮数: {MAX_RETRY_ROUNDS}")
    print()

    # 计算总瓦片数
    total_tiles = 0
    all_tiles = []  # 存储所有瓦片信息

    for zoom in ZOOM_LEVELS:
        min_x, max_x, min_y, max_y = get_tile_range(zoom)
        tiles_count = (max_x - min_x + 1) * (max_y - min_y + 1)
        total_tiles += tiles_count
        print(f"Zoom {zoom}: {tiles_count} 个瓦片 (x: {min_x}-{max_x}, y: {min_y}-{max_y})")

        # 收集所有瓦片
        for x in range(min_x, max_x + 1):
            for y in range(min_y, max_y + 1):
                all_tiles.append((zoom, x, y))

    print(f"\n总计: {total_tiles} 个瓦片")
    print("-" * 60)

    # 创建输出目录
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # 第一轮下载
    downloaded = 0
    skipped = 0
    failed_tiles = []

    print("\n[第 1 轮] 开始下载...")

    for i, (z, x, y) in enumerate(all_tiles):
        # 确保目录存在
        tile_dir = os.path.join(OUTPUT_DIR, str(z), str(x))
        os.makedirs(tile_dir, exist_ok=True)
        output_path = os.path.join(tile_dir, f"{y}.png")

        success, result = download_tile(z, x, y, output_path)

        if success:
            if result == 'skipped':
                skipped += 1
            else:
                downloaded += 1
                # 限速，避免被封
                time.sleep(0.15)
        else:
            failed_tiles.append((z, x, y, output_path))

        # 显示进度
        progress = (i + 1) / total_tiles * 100
        sys.stdout.write(f"\r  进度: {progress:.1f}% | 下载: {downloaded} | 跳过: {skipped} | 失败: {len(failed_tiles)}")
        sys.stdout.flush()

    print()

    # 重试失败的瓦片
    retry_round = 1
    while failed_tiles and retry_round <= MAX_RETRY_ROUNDS:
        print(f"\n[第 {retry_round + 1} 轮] 重试 {len(failed_tiles)} 个失败瓦片...")

        # 等待一段时间再重试
        wait_time = retry_round * 2
        print(f"  等待 {wait_time} 秒后开始...")
        time.sleep(wait_time)

        still_failed = []
        retry_success = 0

        for i, (z, x, y, output_path) in enumerate(failed_tiles):
            success, result = download_tile(z, x, y, output_path)

            if success:
                retry_success += 1
                downloaded += 1
                time.sleep(0.2)
            else:
                still_failed.append((z, x, y, output_path))

            sys.stdout.write(f"\r  重试进度: {i + 1}/{len(failed_tiles)} | 成功: {retry_success} | 仍失败: {len(still_failed)}")
            sys.stdout.flush()

        print()
        failed_tiles = still_failed
        retry_round += 1

    # 最终统计
    print(f"\n{'=' * 60}")
    print(f"下载完成!")
    print(f"  新下载: {downloaded}")
    print(f"  已存在: {skipped}")
    print(f"  最终失败: {len(failed_tiles)}")
    print(f"{'=' * 60}")

    # 如果还有失败的，列出来
    if failed_tiles:
        print(f"\n以下 {len(failed_tiles)} 个瓦片下载失败:")
        for z, x, y, _ in failed_tiles[:10]:
            print(f"  zoom={z}, x={x}, y={y}")
        if len(failed_tiles) > 10:
            print(f"  ... 还有 {len(failed_tiles) - 10} 个")

    # 计算总大小
    total_size = 0
    for root, dirs, files in os.walk(OUTPUT_DIR):
        for f in files:
            total_size += os.path.getsize(os.path.join(root, f))
    print(f"\n瓦片总大小: {total_size / 1024 / 1024:.2f} MB")

if __name__ == '__main__':
    main()
