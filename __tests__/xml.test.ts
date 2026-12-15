import { escapeXml } from "../lib/xml";

describe("escapeXml", () => {
  test("escapes the five XML entities", () => {
    expect(escapeXml(`A & B < C > "D" 'E'`)).toBe(
      "A &amp; B &lt; C &gt; &quot;D&quot; &apos;E&apos;",
    );
  });

  test("leaves plain text and Unicode alone", () => {
    expect(escapeXml("Àdúrà ọjọ́ Sunday")).toBe("Àdúrà ọjọ́ Sunday");
  });
});
