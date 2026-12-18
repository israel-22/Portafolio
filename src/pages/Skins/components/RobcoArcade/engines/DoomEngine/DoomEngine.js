const BASE_URL = import.meta.env.BASE_URL;
const ASSET_BASE = `${BASE_URL}robco/doom/`;


const MAIN_CONFIG = `
fullscreen 0
window_width 320
window_height 200
grabmouse 0
use_mouse 1

key_fire 17
key_use 30
key_speed 31
`;


const EXTRA_CONFIG = `
smooth_pixel_scaling 0
force_software_renderer 1
key_nextweapon 32
`;

export async function startDoom({ canvas, onLog, onError } = {}) {
  if (!canvas) {
    throw new Error("DOOM necesita un elemento canvas.");
  }

  if (canvas.dataset.doomStarted === "true") {
    throw new Error("DOOM ya está iniciado.");
  }

  canvas.dataset.doomStarted = "true";
  canvas.tabIndex = 0;

  const log = (message) => {
    onLog?.(message);
    console.info("[ROBCO DOOM]", message);
  };

  try {
    log("Cargando Chocolate Doom y su paquete de datos...");

    const { default: createDoomModule } =
      await import("./runtime/chocolate-doom.js");

    const doomModule = await createDoomModule({

      
      canvas,
      keyboardListeningElement: canvas,
      noInitialRun: true,

      locateFile: (path) => `${ASSET_BASE}${path}`,

      print: (message) => log(message),

      printErr: (message) => {
        console.error("[DOOM]", message);
      },

      onAbort: (reason) => {
        console.error("[ROBCO DOOM] Abort:", reason);
        onError?.(reason);
      },
    });

    console.log("[DOOM EXPORTED FUNCTIONS]", {
  ccall: typeof doomModule.ccall,
  cwrap: typeof doomModule.cwrap,
  callMain: typeof doomModule.callMain,
  FS: typeof doomModule.FS,
  getValue: typeof doomModule.getValue,
  setValue: typeof doomModule.setValue,
});

    const FS = doomModule.FS;

    console.log(
  "[DOOM ASM EXPORTS]",
  Object.keys(doomModule.asm || {}).filter(
    (key) => /SDL|key|event|main|doom|I_/i.test(key)
  )
);

    console.log(
      "[DOOM MODULE]",
      Object.keys(doomModule).filter((key) =>
        /SDL|key|event|mainLoop/i.test(key),
      ),
    );

    console.log(
  "[DOOM C FUNCTIONS]",
  Object.keys(doomModule).filter(
    (key) => key.startsWith("_")
  )
);

    console.log("[DOOM SDL]", {
      SDL: typeof doomModule.SDL,
      SDL_PushEvent: typeof doomModule.SDL_PushEvent,
      _SDL_PushEvent: typeof doomModule._SDL_PushEvent,
      ccall: typeof doomModule.ccall,
      cwrap: typeof doomModule.cwrap,
    });

    console.log("[DOOM INTERNAL ACCESS]", {
  dynCall: typeof doomModule.dynCall_iiii,
  events: typeof doomModule.JSEvents,
  wasmExports: typeof doomModule.wasmExports,
  asm: typeof doomModule.asm,
  HEAP32: typeof doomModule.HEAP32,
  malloc: typeof doomModule._malloc,
});

    if (!FS) {
      throw new Error(
        "El sistema de archivos de Emscripten no está disponible.",
      );
    }

    const ensureDirectory = (path) => {
      try {
        FS.mkdir(path);
      } catch (error) {
        if (error.code !== "EEXIST") {
          throw error;
        }
      }
    };

    ensureDirectory("/savegames");
    ensureDirectory("/config");

    FS.writeFile("/config/default.cfg", MAIN_CONFIG);
    FS.writeFile("/config/chocolate-doom.cfg", EXTRA_CONFIG);

    log("Configuración preparada.");
    log("Iniciando juego...");

    doomModule.callMain([
      "-window",
      "-iwad",
      "/iwads/freedoom2.wad",
      "-savedir",
      "/savegames",
      "-config",
      "/config/default.cfg",
      "-extraconfig",
      "/config/chocolate-doom.cfg",
    ]);

    const configText = new TextDecoder().decode(
  FS.readFile("/config/default.cfg")
);

console.log("[DOOM CONFIG SIZE]", configText.length);
console.log("[DOOM CONFIG CONTENT]", configText.slice(0, 1200));

    canvas.focus();

    log("Chocolate Doom iniciado.");

    return doomModule;
  } catch (error) {
    canvas.dataset.doomStarted = "false";

    console.error("[ROBCO DOOM] Error:", error);
    onError?.(error);

    throw error;
  }
}
