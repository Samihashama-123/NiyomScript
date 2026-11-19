
/**
 * NiyomScript Execution Engine
 *
 * Runs generated JavaScript inside a Web Worker.
 * Captures console output and runtime errors.
 * Supports execution timeout by terminating the Worker.
 */

export function runJavaScript(code, timeoutMs = 2000) {
    if (typeof code !== "string") {
        return Promise.reject(
            new TypeError("Generated JavaScript must be a string.")
        );
    }

    if (typeof Worker === "undefined") {
        return Promise.reject(
            new Error("Web Worker is not supported in this browser.")
        );
    }

    return new Promise((resolve) => {
        const output = [];
        let finished = false;

        // Worker code
        const workerSource = `
            function formatValue(value) {
                if (typeof value === "string") return value;
                if (value === undefined) return "undefined";
                if (value === null) return "null";

                try {
                    return JSON.stringify(value);
                } catch {
                    return String(value);
                }
            }

            console.log = (...args) => {
                self.postMessage({
                    type: "output",
                    value: args.map(formatValue).join(" ")
                });
            };

            console.info = console.log;
            console.warn = console.log;

            try {
                // Generated NiyomScript JavaScript
                ${code}

                self.postMessage({ type: "finished" });
            } catch (error) {
                self.postMessage({
                    type: "runtime-error",
                    message: error.name + ": " + error.message
                });
            }
        `;

        const blob = new Blob(
            [workerSource],
            { type: "text/javascript" }
        );

        const workerURL = URL.createObjectURL(blob);
        const worker = new Worker(workerURL);

        function cleanup() {
            worker.terminate();
            URL.revokeObjectURL(workerURL);
            clearTimeout(timeout);
        }

        function finish(result) {
            if (finished) return;

            finished = true;
            cleanup();
            resolve(result);
        }

        worker.onmessage = (event) => {
            const message = event.data;

            if (message.type === "output") {
                output.push(message.value);
            }

            if (message.type === "runtime-error") {
                finish({
                    output,
                    error: message.message,
                    timedOut: false
                });
            }

            if (message.type === "finished") {
                finish({
                    output,
                    error: null,
                    timedOut: false
                });
            }
        };

        worker.onerror = (event) => {
            finish({
                output,
                error: event.message || "JavaScript execution failed.",
                timedOut: false
            });
        };

        const timeout = setTimeout(() => {
            finish({
                output,
                error: `Execution stopped after ${timeoutMs} ms.`,
                timedOut: true
            });
        }, timeoutMs);
    });
}
