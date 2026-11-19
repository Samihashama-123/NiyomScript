
/**
 * NiyomScript Preprocessor
 * Removes comments without damaging string literals.
 * Preserves source line numbers.
 */

export function preprocess(source) {
    if (typeof source !== "string") {
        throw new TypeError("Source code must be a string.");
    }

    let result = "";
    let i = 0;

    while (i < source.length) {
        const char = source[i];
        const next = source[i + 1];

        // Handle string literals
        if (char === '"' || char === "'") {
            const quote = char;

            result += char;
            i++;

            while (i < source.length) {
                const current = source[i];

                result += current;
                i++;

                // Handle escaped characters
                if (current === "\\") {
                    if (i < source.length) {
                        result += source[i];
                        i++;
                    }
                    continue;
                }

                // End of string
                if (current === quote) {
                    break;
                }
            }

            continue;
        }

        // Single-line comment
        if (char === "/" && next === "/") {
            i += 2;

            while (i < source.length && source[i] !== "\n") {
                i++;
            }

            continue;
        }

        // Multiline comment
        if (char === "/" && next === "*") {
            i += 2;
            let closed = false;

            while (i < source.length) {
                if (source[i] === "*" && source[i + 1] === "/") {
                    i += 2;
                    closed = true;
                    break;
                }

                // Preserve line numbers
                if (source[i] === "\n") {
                    result += "\n";
                }

                i++;
            }

            if (!closed) {
                throw new SyntaxError(
                    "Unterminated multiline comment."
                );
            }

            continue;
        }

        result += char;
        i++;
    }

    return result;
}
