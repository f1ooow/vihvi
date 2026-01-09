#!/usr/bin/env python3
"""
按城市估算离线瓦片数量与占用空间（路线规划工具）

用途：
  - 估算路线规划里“几个城市”如果把瓦片下全，需要多少磁盘空间
  - 可选检查现有 tiles 目录缺失比例（快速判断“瓦片不全”程度）

说明：
  - 边界框来自各城市数据文件里出现的 geoCoordinates 或 canvas 坐标（x/y）
  - canvas 坐标按前端同款公式换算为经纬度：lat = baseLat + (y-300)*0.001, lon = baseLon + (x-400)*0.001
"""

from __future__ import annotations

import argparse
import os
import re
from dataclasses import dataclass
from typing import Dict, Iterable, List, Tuple


@dataclass(frozen=True)
class CitySpec:
    key: str
    name: str
    center: Tuple[float, float]  # (lat, lon)
    data_file: str


CITY_SPECS: List[CitySpec] = [
    CitySpec("zhangzhou", "福建漳州", (24.51, 117.65), "data.js"),
    CitySpec("beijing", "北京", (39.90, 116.40), "data-beijing.js"),
    CitySpec("shanghai", "上海", (31.23, 121.47), "data-shanghai.js"),
    CitySpec("guangzhou", "广州", (23.13, 113.26), "data-guangzhou.js"),
    CitySpec("shenzhen", "深圳", (22.54, 114.06), "data-shenzhen.js"),
    CitySpec("hangzhou", "杭州", (30.25, 120.16), "data-hangzhou.js"),
    CitySpec("chengdu", "成都", (30.66, 104.06), "data-chengdu.js"),
    CitySpec("wuhan", "武汉", (30.59, 114.30), "data-wuhan.js"),
    CitySpec("xian", "西安", (34.27, 108.94), "data-xian.js"),
    CitySpec("chongqing", "重庆", (29.56, 106.55), "data-chongqing.js"),
]


GEO_RE = re.compile(r"geoCoordinates\s*:\s*\{\s*lat\s*:\s*([-\d.]+)\s*,\s*lon\s*:\s*([-\d.]+)", re.I)
XY_RE = re.compile(r"\b(?:topLeft|bottomRight|coordinates)\s*:\s*\{\s*x\s*:\s*([-\d.]+)\s*,\s*y\s*:\s*([-\d.]+)", re.I)


def deg2num(lat_deg: float, lon_deg: float, zoom: int) -> Tuple[int, int]:
    import math

    lat_rad = math.radians(lat_deg)
    n = 2.0 ** zoom
    x = int((lon_deg + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n)
    return x, y


def tile_range_for_bounds(zoom: int, bounds: Tuple[float, float, float, float]) -> Tuple[int, int, int, int]:
    lat_min, lat_max, lon_min, lon_max = bounds
    # y 轴方向与纬度相反：高纬度 y 更小
    x_min, y_min = deg2num(lat_max, lon_min, zoom)
    x_max, y_max = deg2num(lat_min, lon_max, zoom)
    return x_min, x_max, y_min, y_max


def read_points_from_city_file(file_path: str, base_center: Tuple[float, float]) -> List[Tuple[float, float]]:
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    points: List[Tuple[float, float]] = []

    # 真实经纬度
    for lat_s, lon_s in GEO_RE.findall(content):
        try:
            points.append((float(lat_s), float(lon_s)))
        except ValueError:
            pass

    # canvas 坐标换算（与前端一致）
    base_lat, base_lon = base_center
    for x_s, y_s in XY_RE.findall(content):
        try:
            x = float(x_s)
            y = float(y_s)
        except ValueError:
            continue
        lat = base_lat + (y - 300.0) * 0.001
        lon = base_lon + (x - 400.0) * 0.001
        points.append((lat, lon))

    return points


def bounds_from_points(points: List[Tuple[float, float]]) -> Tuple[float, float, float, float]:
    lats = [p[0] for p in points]
    lons = [p[1] for p in points]
    return min(lats), max(lats), min(lons), max(lons)


def pad_bounds(bounds: Tuple[float, float, float, float], pad_ratio: float, min_pad_deg: float) -> Tuple[float, float, float, float]:
    lat_min, lat_max, lon_min, lon_max = bounds
    lat_span = max(0.0, lat_max - lat_min)
    lon_span = max(0.0, lon_max - lon_min)
    lat_pad = max(min_pad_deg, lat_span * pad_ratio)
    lon_pad = max(min_pad_deg, lon_span * pad_ratio)
    return lat_min - lat_pad, lat_max + lat_pad, lon_min - lon_pad, lon_max + lon_pad


def iter_png_files(root_dir: str) -> Iterable[str]:
    for base, _, files in os.walk(root_dir):
        for name in files:
            if name.lower().endswith(".png"):
                yield os.path.join(base, name)


def estimate_avg_tile_size_bytes(tiles_dir: str, sample_limit: int) -> int:
    sizes: List[int] = []
    for path in iter_png_files(tiles_dir):
        try:
            sizes.append(os.path.getsize(path))
        except OSError:
            continue
        if len(sizes) >= sample_limit:
            break
    if not sizes:
        return 15 * 1024  # 兜底：15KB/瓦片
    return int(sum(sizes) / len(sizes))


def format_bytes(num_bytes: int) -> str:
    units = ["B", "KB", "MB", "GB", "TB"]
    size = float(num_bytes)
    for unit in units:
        if size < 1024 or unit == units[-1]:
            if unit == "B":
                return f"{int(size)} {unit}"
            return f"{size:.2f} {unit}"
        size /= 1024
    return f"{size:.2f} TB"


def count_missing_tiles(tiles_dir: str, zoom: int, bounds: Tuple[float, float, float, float]) -> Tuple[int, int]:
    x_min, x_max, y_min, y_max = tile_range_for_bounds(zoom, bounds)
    total = (x_max - x_min + 1) * (y_max - y_min + 1)
    missing = 0
    for x in range(x_min, x_max + 1):
        for y in range(y_min, y_max + 1):
            path = os.path.join(tiles_dir, str(zoom), str(x), f"{y}.png")
            if not os.path.exists(path):
                missing += 1
    return missing, total


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--zoom-min", type=int, default=3)
    parser.add_argument("--zoom-max", type=int, default=15)
    parser.add_argument("--pad-ratio", type=float, default=0.2, help="按范围比例扩边界框")
    parser.add_argument("--min-pad-deg", type=float, default=0.03, help="最小扩边界框（度）")
    parser.add_argument("--tiles-dir", default=os.path.join(os.path.dirname(__file__), "map-tiles"))
    parser.add_argument("--sample-limit", type=int, default=3000, help="用于估算平均瓦片大小的采样数量上限")
    parser.add_argument("--check-existing", action="store_true", help="检查现有 tiles 目录缺失比例（会更慢）")
    parser.add_argument("--check-zoom-min", type=int, default=8)
    parser.add_argument("--check-zoom-max", type=int, default=13)
    args = parser.parse_args()

    zoom_min = min(args.zoom_min, args.zoom_max)
    zoom_max = max(args.zoom_min, args.zoom_max)

    avg_tile_bytes = estimate_avg_tile_size_bytes(args.tiles_dir, args.sample_limit)

    print("路线规划离线瓦片空间估算")
    print(f"- tiles 目录: {args.tiles_dir}")
    print(f"- 缩放级别: z{zoom_min} ~ z{zoom_max}")
    print(f"- 平均瓦片大小(采样): {format_bytes(avg_tile_bytes)}")

    grand_tiles = 0
    grand_bytes = 0

    for spec in CITY_SPECS:
        data_path = os.path.join(os.path.dirname(__file__), spec.data_file)
        if not os.path.exists(data_path):
            print(f"\n[{spec.name}] 未找到数据文件: {data_path}")
            continue

        points = read_points_from_city_file(data_path, spec.center)
        if not points:
            print(f"\n[{spec.name}] 未解析到坐标点，跳过")
            continue

        raw_bounds = bounds_from_points(points)
        bounds = pad_bounds(raw_bounds, args.pad_ratio, args.min_pad_deg)

        city_tiles = 0
        for z in range(zoom_min, zoom_max + 1):
            x_min, x_max, y_min, y_max = tile_range_for_bounds(z, bounds)
            city_tiles += (x_max - x_min + 1) * (y_max - y_min + 1)

        city_bytes = city_tiles * avg_tile_bytes
        grand_tiles += city_tiles
        grand_bytes += city_bytes

        print(f"\n[{spec.name}]")
        print(f"  - 数据文件: {spec.data_file}")
        print(f"  - 坐标点数: {len(points)}")
        print(f"  - 边界框(扩边界): lat {bounds[0]:.4f} ~ {bounds[1]:.4f}, lon {bounds[2]:.4f} ~ {bounds[3]:.4f}")
        print(f"  - 预计瓦片数: {city_tiles:,}")
        print(f"  - 预计空间: {format_bytes(city_bytes)}")

        if args.check_existing:
            miss_total = 0
            all_total = 0
            for z in range(args.check_zoom_min, args.check_zoom_max + 1):
                missing, total = count_missing_tiles(args.tiles_dir, z, bounds)
                miss_total += missing
                all_total += total
            if all_total > 0:
                pct = miss_total / all_total * 100
                print(f"  - 现有瓦片缺失(z{args.check_zoom_min}-z{args.check_zoom_max}): {miss_total:,}/{all_total:,} ({pct:.1f}%)")

    print("\n[汇总]")
    print(f"  - 总瓦片数(按城市分别估算后相加): {grand_tiles:,}")
    print(f"  - 总空间(按平均瓦片大小估算): {format_bytes(grand_bytes)}")
    print("  - 备注：不同城市边界框可能重叠，本汇总未做去重（偏保守）。")


if __name__ == "__main__":
    main()
