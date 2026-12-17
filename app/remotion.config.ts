// Studio render config (adaptation for this VM, 2026-12-11).
// This machine has no GPU: the package's recommended --gl=angle fails to create a
// WebGL context here ("THREE.WebGLRenderer: Error creating WebGL context").
// Software rendering works with SwiftShader + the unsafe-swiftshader opt-in that
// current Chrome requires for software WebGL fallback. Renders are CPU-bound and
// slower; on a machine with a GPU, switch back to "angle" and drop the flag.
import { Config } from "@remotion/cli/config";

Config.setChromiumOpenGlRenderer("swiftshader");
Config.setChromiumFlags({ "enable-unsafe-swiftshader": true });
Config.setConcurrency(2);
