// Save a photo as src/assets/images/menu/<dish-id>.jpg.
const photoFiles = import.meta.glob('/src/assets/images/menu/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const photosByDishId = Object.entries(photoFiles).reduce<Record<string, string>>(
  (photos, [path, url]) => {
    const fileName = path.slice(path.lastIndexOf('/') + 1);
    const dishId = fileName.replace(/\.[^.]+$/, '').toLowerCase();
    photos[dishId] = url;
    return photos;
  },
  {}
);

export function getDishPhoto(dishId: string): string | undefined {
  return photosByDishId[dishId.toLowerCase()];
}
