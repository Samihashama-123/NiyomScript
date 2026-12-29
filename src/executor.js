export function runJavaScript(code, timeoutMs = 2000, onInput = null) {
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
        let timeout = null;

        const workerSource = `
            let inputResolver = null;

            function __niyomInput(promptText = "") {
                return new Promise((resolve) => {
                    inputResolver = resolve;
                    self.postMessage({
                        type: "input-request",
                        prompt: String(promptText)
                    });
                });
            }

            self.onmessage = (e) => {
                if (e.data && e.data.type === "input-response" && inputResolver) {
                    const resolver = inputResolver;
                    inputResolver = null;
                    const raw = e.data.value;
                    // Auto-convert pure numeric strings to Number
                    const val = (raw !== "" && !isNaN(raw)) ? Number(raw) : raw;
                    resolver(val);
                }
            };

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

            (async () => {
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
            })();
        `;

        const blob = new Blob([workerSource], { type: "text/javascript" });
        const workerURL = URL.createObjectURL(blob);
        const worker = new Worker(workerURL);

        function startTimeout() {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                finish({
                    output,
                    error: `Execution stopped after ${timeoutMs} ms.`,
                    timedOut: true
                });
            }, timeoutMs);
        }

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

        worker.onmessage = async (event) => {
            const message = event.data;

            if (message.type === "output") {
                output.push(message.value);
            }

            if (message.type === "input-request") {
                clearTimeout(timeout); // Pause timeout while waiting for user
                let userValue = "";
                if (typeof onInput === "function") {
                    userValue = await onInput(message.prompt);
                } else {
                    userValue = window.prompt(message.prompt) ?? "";
                }
                worker.postMessage({ type: "input-response", value: userValue });
                startTimeout();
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

        startTimeout();
    });
}