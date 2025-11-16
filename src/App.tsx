import { useState } from "react";
import Header from "./components/Header";
import ImageUpload from "./components/ImageUpload";
import ModelViewer from "./components/ModelViewer";
import ConversionControls from "./components/ConversionControls";
import { convertImage } from "./api";

function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [model3D, setModel3D] = useState<any>(null);
  const [settings] = useState({
    depth: 50,
    quality: "medium",
    style: "realistic",
  });

  const handleImageUpload = (url: string) => {
    setUploadedImage(url);
    setModel3D(null);
  };

  const handleConvert = async () => {
    if (!uploadedImage) return;

    const blob = await (await fetch(uploadedImage)).blob();
    const file = new File([blob], "floorplan.png", { type: blob.type });

    setIsConverting(true);
    try {
      const data = await convertImage(file);
      setModel3D(data);
    } catch (e: any) {
      alert("Conversion failed: " + e.message);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <ImageUpload onImageUpload={handleImageUpload} uploadedImage={uploadedImage} />
            <ConversionControls
              settings={settings}
              onSettingsChange={() => {}}
              onConvert={handleConvert}
              isConverting={isConverting}
              hasImage={!!uploadedImage}
            />
          </div>

          <ModelViewer
            model3D={model3D}
            isConverting={isConverting}
            uploadedImage={uploadedImage}
          />
        </div>
      </main>
    </div>
  );
}

export default App;