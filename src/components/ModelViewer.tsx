import { Loader2, Box } from "lucide-react";
import { useEffect, useRef } from "react";

interface ModelViewerProps {
  model3D: any | null;
  isConverting: boolean;
  uploadedImage: string | null;
}

export default function ModelViewer({
  model3D,
  isConverting,
  uploadedImage,
}: ModelViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!iframeRef.current?.contentWindow || !model3D) return;
    iframeRef.current.contentWindow.postMessage(
      { type: "FLOORPLAN_DATA", payload: model3D },
      "*"
    );
  }, [model3D]);

  if (isConverting) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 h-full min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-300 mb-2">Converting to 3D…</p>
        </div>
      </div>
    );
  }

  if (!model3D) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 h-full min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <Box className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">Your 3D model will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 h-full min-h-[500px] relative">
      <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
        <Box className="w-5 h-5 text-cyan-400" />
        3D Model Preview
      </h2>

      <iframe
        ref={iframeRef}
        src="/viewer/index.html"
        className="w-full h-[calc(100%-3rem)] border-0 rounded-lg"
        title="3D Viewer"
      />

      {uploadedImage && (
        <div className="absolute top-4 right-4 w-32 h-32 rounded-lg overflow-hidden border-2 border-slate-700">
          <img src={uploadedImage} alt="Original" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}