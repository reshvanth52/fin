import { Box } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-700">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg">
            <Box className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">2D to 3D Converter</h1>
            <p className="text-sm text-slate-400">Transform your images into 3D models</p>
          </div>
        </div>
      </div>
    </header>
  );
}