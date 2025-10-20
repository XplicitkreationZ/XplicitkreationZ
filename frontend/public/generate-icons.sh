#!/bin/bash

# Create a simple SVG icon
cat > icon.svg << 'SVG'
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#grad)" rx="100"/>
  <text x="256" y="320" font-size="300" text-anchor="middle" fill="white" font-family="Arial">🦝</text>
  <text x="256" y="450" font-size="60" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold">WellnessPal</text>
</svg>
SVG

echo "SVG icon created!"
echo "To convert to PNG, you can:"
echo "1. Use the icon generator at: http://localhost:3000/create-icons.html"
echo "2. Or use an online tool like: https://cloudconvert.com/svg-to-png"
echo "3. Or install ImageMagick and run:"
echo "   convert -background none icon.svg -resize 192x192 icon-192.png"
echo "   convert -background none icon.svg -resize 512x512 icon-512.png"

