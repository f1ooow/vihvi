"""
生成应用图标 - 运行此脚本生成 icon.ico 和 icon.png
需要安装: pip install Pillow
"""
from PIL import Image, ImageDraw, ImageFont
import os

def create_icon():
    # 创建 256x256 的图标
    size = 256
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 绘制圆形背景 - 使用蓝色渐变色
    center = size // 2
    radius = size // 2 - 10

    # 绘制主圆形（深蓝色）
    draw.ellipse(
        [center - radius, center - radius, center + radius, center + radius],
        fill='#1e3c72'
    )

    # 绘制内圆（浅蓝色）
    inner_radius = radius - 20
    draw.ellipse(
        [center - inner_radius, center - inner_radius,
         center + inner_radius, center + inner_radius],
        fill='#2a5298'
    )

    # 绘制货车图标（简化版）
    truck_color = 'white'

    # 车身
    draw.rectangle([70, 100, 170, 160], fill=truck_color)

    # 车头
    draw.rectangle([170, 115, 200, 160], fill=truck_color)

    # 车轮
    draw.ellipse([85, 150, 115, 180], fill='#1e3c72', outline=truck_color, width=3)
    draw.ellipse([145, 150, 175, 180], fill='#1e3c72', outline=truck_color, width=3)

    # 货物箱线条
    draw.rectangle([80, 105, 165, 155], outline='#1e3c72', width=2)
    draw.line([80, 130, 165, 130], fill='#1e3c72', width=2)

    # 保存为不同尺寸
    output_dir = os.path.dirname(os.path.abspath(__file__))
    public_dir = os.path.join(output_dir, '..', 'public')

    if not os.path.exists(public_dir):
        os.makedirs(public_dir)

    # 保存 PNG
    png_path = os.path.join(public_dir, 'icon.png')
    img.save(png_path, 'PNG')
    print(f'Generated: {png_path}')

    # 生成多尺寸图标用于 ICO
    sizes = [16, 32, 48, 64, 128, 256]
    icons = []
    for s in sizes:
        resized = img.resize((s, s), Image.Resampling.LANCZOS)
        icons.append(resized)

    # 保存 ICO
    ico_path = os.path.join(public_dir, 'icon.ico')
    icons[0].save(
        ico_path,
        format='ICO',
        sizes=[(s, s) for s in sizes],
        append_images=icons[1:]
    )
    print(f'Generated: {ico_path}')

if __name__ == '__main__':
    try:
        create_icon()
        print('\nIcon generation completed!')
    except ImportError:
        print('Please install Pillow first: pip install Pillow')
    except Exception as e:
        print(f'Generation failed: {e}')
