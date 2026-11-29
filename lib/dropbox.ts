// Convert a Dropbox *share* link into a direct link that an <audio> element can
// stream inline.
//
// Share links come in two shapes:
//   old:  https://www.dropbox.com/s/<id>/<file>?dl=0
//   new:  https://www.dropbox.com/scl/fi/<id>/<file>?rlkey=<key>&st=<..>&dl=0
//
// Setting `raw=1` on the original www.dropbox.com host makes Dropbox redirect to
// an inline-served copy on dl.dropboxusercontent.com, and — crucially — keeps the
// `rlkey` that the new /scl/ links 404 without. Anything that isn't a dropbox.com
// share link (an already-direct link, or some other host) is returned unchanged,
// so an admin can also paste a link that's already direct.
//
// NOTE: Dropbox hotlinking is unofficial. Fine at congregation scale; links can
// break under a real traffic spike. We store the converted link at save time.
export function toDirectLink(shareUrl: string): string {
  const trimmed = shareUrl.trim();
  if (!trimmed) return "";

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return trimmed; // not a URL — hand it back untouched
  }

  const host = url.hostname.toLowerCase();
  if (host !== "www.dropbox.com" && host !== "dropbox.com") {
    return url.toString();
  }

  url.searchParams.delete("dl");
  url.searchParams.set("raw", "1");
  return url.toString();
}
