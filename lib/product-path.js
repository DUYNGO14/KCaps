export function productSlug(product) {
  return new URL(product.url).pathname.split('/').filter(Boolean).pop();
}

export function productPath(product) {
  return '/ban-phim/' + productSlug(product);
}
