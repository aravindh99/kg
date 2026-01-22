// Player utility functions
export const getMediaUrl = (ad, baseUrl) => {
  const folder = ad.type === "image" ? "images" : "videos";
  return `${baseUrl}/uploads/${folder}/${ad.filename}`;
};

export const calculateNextIndex = (currentIndex, itemsLength, repeat) => {
  if (currentIndex < itemsLength - 1) {
    return currentIndex + 1;
  }
  return repeat ? 0 : currentIndex;
};
