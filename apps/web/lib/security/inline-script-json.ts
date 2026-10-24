/**
 * Serialise a value for embedding inside an inline <script> (JSON-LD or a JS literal).
 * JSON.stringify alone does not escape "</script>", "<!--" or U+2028/2029, so a string value
 * could terminate the script element. Escaping <, >, & and the line separators keeps the output
 * valid JSON/JS while making it inert as HTML.
 */
export function serializeForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
