const BASE_URL = import.meta.env.BASE_URL;
const ASSET_BASE = `${BASE_URL}robco/doom/`;

const MAIN_CONFIG = `
fullscreen 0
window_width 320
window_height 200
grabmouse 0
use_mouse 1
`;

const EXTRA_CONFIG = `
smooth_pixel_scaling 0
force_software_renderer 1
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

    const runtimeUrl = `${ASSET_BASE}chocolate-doom.js`;

    const { default: createDoomModule } = await import(
      /* @vite-ignore */ runtimeUrl
    );

    const moduleConfig = {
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

      preRun: [
        () => {
          const FS = moduleConfig.FS;

          if (!FS) {
            throw new Error(
              "El sistema de archivos de Emscripten no está disponible."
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
        },
      ],
    };

    const doomModule = await createDoomModule(moduleConfig);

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
