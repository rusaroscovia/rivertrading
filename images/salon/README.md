# Salon product media

The salon-assets page uses product records in [`../../js/salon-assets-data.js`](../../js/salon-assets-data.js). Product cards intentionally have no photos. To add media to a product, add its image paths to that record's `images` array and, optionally, one video path to its `video` property. The View More gallery displays every image in the array and the optional video; it is not limited to four photos.

Use product photos that are **1200 × 900 px**, landscape, with a **4:3** aspect ratio. Store the files in this folder and use paths relative to `pages/salon-assets.html`, for example `../images/salon/barber-brush-front.jpg`. Store videos in `videos/` and use a path such as `../videos/salon-001.mp4`.

Example:

```js
{
  id: 'salon-001',
  name: 'BARBER BRUSH',
  images: [
    '../images/salon/barber-brush-front.jpg',
    '../images/salon/barber-brush-side.jpg',
    '../images/salon/barber-brush-package.jpg',
    '../images/salon/barber-brush-detail.jpg',
    '../images/salon/barber-brush-in-use.jpg'
  ],
  video: '../videos/salon-001.mp4'
}
```
