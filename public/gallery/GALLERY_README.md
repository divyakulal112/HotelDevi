# Sri Devi Hotel – Photo Gallery Guide

## How to Add Your Real Hotel Photos

Place your photo files in this folder: `public/gallery/`

Then open:  
`src/components/customer/HotelGallery.jsx`

For each photo slot, update the `src` field:

| Photo Slot         | File to place in `public/gallery/` | Change `src` field to         |
|--------------------|-------------------------------------|-------------------------------|
| Hotel Exterior     | `exterior.jpg`                      | `'/gallery/exterior.jpg'`     |
| Restaurant Interior| `interior.jpg`                      | `'/gallery/interior.jpg'`     |
| Reception Area     | `reception.jpg`                     | `'/gallery/reception.jpg'`    |
| Food & Dishes      | `food.jpg`                          | `'/gallery/food.jpg'`         |
| Dining Area        | `dining.jpg`                        | `'/gallery/dining.jpg'`       |

Also set `isPlaceholder: false` for each slot once replaced.

## Recommended Photo Specs
- Format: JPG or WebP
- Minimum: 800×600 px
- Aspect ratio: approximately 4:3 or 1:1 for small slots
- File size: under 500 KB for best performance

## Example Change (in HotelGallery.jsx)

```js
// BEFORE (placeholder)
{
  id: 'exterior',
  src: null,
  isPlaceholder: true,
  ...
}

// AFTER (real photo)
{
  id: 'exterior',
  src: '/gallery/exterior.jpg',
  isPlaceholder: false,
  ...
}
```
