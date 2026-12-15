import { guessAudioExtension } from "../lib/ai/transcribe";

describe("guessAudioExtension", () => {
  test("uses the URL's own extension, lower-cased, ignoring the query", () => {
    expect(guessAudioExtension("https://x.test/sermon.M4A?dl=1")).toBe(".m4a");
    expect(guessAudioExtension("https://x.test/a/b.webm")).toBe(".webm");
  });

  test("falls back to the MIME type when the URL has none", () => {
    expect(guessAudioExtension("https://x.test/download?id=7", "audio/mpeg")).toBe(
      ".mp3",
    );
    expect(guessAudioExtension("https://x.test/download?id=7", "audio/wav")).toBe(
      ".wav",
    );
    expect(
      guessAudioExtension("https://x.test/download?id=7", "audio/mp4; codecs=mp4a.40.2"),
    ).toBe(".m4a");
  });

  test("defaults to .mp3 when neither says anything", () => {
    expect(guessAudioExtension("https://x.test/download")).toBe(".mp3");
    expect(guessAudioExtension("https://x.test/download", "application/octet-stream")).toBe(
      ".mp3",
    );
  });
});
