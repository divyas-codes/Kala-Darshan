import { Box } from 'lucide-react';

interface ModelViewer3DProps {
  model3d: string;
  poster?: string;
  alt: string;
}

/**
 * Interactive 3D Craft Viewer powered by Google's <model-viewer> web component.
 * Supports drag-to-rotate, pinch-to-zoom, and gentle auto-rotate for products
 * with a verified .glb model URL.
 */
export function ModelViewer3D({ model3d, poster, alt }: ModelViewer3DProps) {
  return (
    <div className="space-y-3">
      <div
        role="region"
        aria-label={`Interactive 3D view of ${alt}`}
        className="relative w-full aspect-[4/3] min-h-[340px] rounded-2xl overflow-hidden border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-gradient-to-b from-[#F4EBDC] to-[#E6D6BE] dark:from-[#261D18] dark:to-[#18120F]"
      >
        <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FBF7F0]/92 dark:bg-[#1A1411]/92 text-xs font-semibold text-[#3B2A20] dark:text-[#F3EAE0] border border-[#3B2A20]/12 dark:border-[#F6EFE3]/15 pointer-events-none">
          <Box className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
          <span>3D View</span>
        </div>

        <model-viewer
          src={model3d}
          poster={poster}
          alt={alt}
          camera-controls
          auto-rotate
          touch-action="pan-y"
          shadow-intensity="1"
          exposure="1"
          className="w-full h-full min-h-[340px] block"
        />

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <p className="text-[11px] font-medium text-[#3B2A20]/85 dark:text-[#F3EAE0]/85 bg-[#FBF7F0]/90 dark:bg-[#1A1411]/90 px-3 py-1 rounded-md border border-[#3B2A20]/10 dark:border-[#F6EFE3]/15 whitespace-nowrap shadow-xs">
            Drag to rotate · Pinch to zoom
          </p>
        </div>
      </div>
    </div>
  );
}
