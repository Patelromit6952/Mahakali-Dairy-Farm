export interface DevicePerformanceProfile {
  webglSupported: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  pixelRatio: number;
  enableShadows: boolean;
  grassCount: number;
  reducedMotion: boolean;
}

let cachedProfile: DevicePerformanceProfile | null = null;

/**
 * Probes WebGL2 support and GPU renderer string once without leaving an active probe context.
 * Follows software-WebGL guard: `isSoftwareGl` adjusts rendering cost (pixelRatio, shadows,
 * frame pacing) while keeping all 7 scenes and objects identical.
 */
export function detectDevicePerformance(): DevicePerformanceProfile {
  if (cachedProfile) return cachedProfile;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      webglSupported: false,
      isSoftwareGl: true,
      isMobile: false,
      pixelRatio: 1,
      enableShadows: false,
      grassCount: 240,
      reducedMotion: false,
    };
  }

  let webglSupported = false;
  let isSoftwareGl = false;

  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);

    if (gl) {
      webglSupported = true;
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const rendererString = String(gl.getParameter(param) ?? '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        rendererString,
      );
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webglSupported = false;
    isSoftwareGl = true;
  }

  const isMobile = window.innerWidth < 768;
  const reducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  cachedProfile = {
    webglSupported,
    isSoftwareGl,
    isMobile,
    pixelRatio: isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2),
    enableShadows: !isSoftwareGl,
    grassCount: isMobile ? 320 : 520,
    reducedMotion,
  };

  return cachedProfile;
}
