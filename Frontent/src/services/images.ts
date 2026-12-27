/** Asks Cloudinary for a picture of this width, in the best format for the browser. */
export function sizedImage(url: string, width: number) {
  return url.replace(/(\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`);
}
