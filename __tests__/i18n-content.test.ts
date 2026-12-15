import { missingTranslations } from "../lib/i18n-content";

describe("missingTranslations", () => {
  test("lists yo and pcm when only English is saved", () => {
    expect(missingTranslations({ en: "Hello" })).toEqual(["yo", "pcm"]);
  });

  test("ignores blank or whitespace values", () => {
    expect(
      missingTranslations({ en: "Hello", yo: "  ", pcm: "How far" }),
    ).toEqual(["yo"]);
  });

  test("unions the gaps across several fields", () => {
    expect(
      missingTranslations(
        { en: "Title", yo: "Àkọlé", pcm: "Title" },
        { en: "Body", pcm: "Body" },
      ),
    ).toEqual(["yo"]);
  });

  test("returns nothing when every field is translated", () => {
    expect(
      missingTranslations(
        { en: "A", yo: "B", pcm: "C" },
        { en: "D", yo: "E", pcm: "F" },
      ),
    ).toEqual([]);
  });

  test("treats a missing field as untranslated", () => {
    expect(missingTranslations(undefined)).toEqual(["yo", "pcm"]);
  });
});
