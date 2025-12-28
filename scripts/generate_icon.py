"""
Generate app icon - Run this script to generate icon.ico and icon.png
Requires: pip install Pillow
"""
from PIL import Image, ImageDraw
import os

def create_icon():
    # Create 512x512 icon (larger base for better quality)
    size = 512
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    center = size // 2
    radius = size // 2 - 20

    # Draw main circle (dark blue)
    draw.ellipse(
        [center - radius, center - radius, center + radius, center + radius],
        fill='#1e3c72'
    )

    # Draw inner circle (light blue)
    inner_radius = radius - 40
    draw.ellipse(
        [center - inner_radius, center - inner_radius,
         center + inner_radius, center + inner_radius],
        fill='#2a5298'
    )

    # Draw truck icon (simplified)
    truck_color = 'white'
    scale = size / 256

    # Truck body
    draw.rectangle([int(70*scale), int(100*scale), int(170*scale), int(160*scale)], fill=truck_color)

    # Truck head
    draw.rectangle([int(170*scale), int(115*scale), int(200*scale), int(160*scale)], fill=truck_color)

    # Wheels
    draw.ellipse([int(85*scale), int(150*scale), int(115*scale), int(180*scale)], fill='#1e3c72', outline=truck_color, width=int(3*scale))
    draw.ellipse([int(145*scale), int(150*scale), int(175*scale), int(180*scale)], fill='#1e3c72', outline=truck_color, width=int(3*scale))

    # Cargo lines
    draw.rectangle([int(80*scale), int(105*scale), int(165*scale), int(155*scale)], outline='#1e3c72', width=int(2*scale))
    draw.line([int(80*scale), int(130*scale), int(165*scale), int(130*scale)], fill='#1e3c72', width=int(2*scale))

    output_dir = os.path.dirname(os.path.abspath(__file__))
    public_dir = os.path.join(output_dir, '..', 'public')

    if not os.path.exists(public_dir):
        os.makedirs(public_dir)

    # Save PNG (256x256 for electron)
    png_path = os.path.join(public_dir, 'icon.png')
    img_256 = img.resize((256, 256), Image.Resampling.LANCZOS)
    img_256.save(png_path, 'PNG')
    print(f'Generated: {png_path}')

    # Generate ICO with multiple sizes (256 must be included and be first for electron-builder)
    ico_path = os.path.join(public_dir, 'icon.ico')

    # Create images for all sizes
    sizes = [256, 128, 64, 48, 32, 16]
    icon_images = []
    for s in sizes:
        resized = img.resize((s, s), Image.Resampling.LANCZOS)
        icon_images.append(resized)

    # Save ICO - the first image determines the "main" size
    icon_images[0].save(
        ico_path,
        format='ICO',
        sizes=[(s, s) for s in sizes]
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
