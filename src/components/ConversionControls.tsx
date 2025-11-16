import { Settings, Zap } from 'lucide-react';

interface ConversionSettings {
  depth: number;
  quality: string;
  style: string;
}

interface Props {
  settings: ConversionSettings;
  onSettingsChange: (s: ConversionSettings) => void;
  onConvert: () => void;
  isConverting: boolean;
  hasImage: boolean;
}

export default function ConversionControls({
  settings,
  onSettingsChange,
  onConvert,
  isConverting,
  hasImage,
}: Props) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
      <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-blue-400" />
        Conversion Settings
      </h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-3">
            Depth Level: {settings.depth}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.depth}
            onChange={(e) => onSettingsChange({ ...settings, depth: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>Shallow</span>
            <span>Deep</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-3">Quality</label>
          <div className="grid grid-cols-3 gap-2">
            {['low', 'medium', 'high'].map((q) => (
              <button
                key={q}
                onClick={() => onSettingsChange({ ...settings, quality: q })}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                  settings.quality === q
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-3">Style</label>
          <div className="grid grid-cols-2 gap-2">
            {['realistic', 'stylized', 'cartoon', 'abstract'].map((s) => (
              <button
                key={s}
                onClick={() => onSettingsChange({ ...settings, style: s })}
                className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                  settings.style === s
                    ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onConvert}
          disabled={!hasImage || isConverting}
          className={`w-full py-4 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-all ${
            !hasImage || isConverting
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50'
          }`}
        >
          <Zap className="w-5 h-5" />
          {isConverting ? 'Converting...' : 'Convert to 3D'}
        </button>
      </div>
    </div>
  );
}