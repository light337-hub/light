import React from 'react';
import { Upload, Camera } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  onCameraRequested: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, onCameraRequested }) => {
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageSelected(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 border-2 border-dashed border-cyan-500/30 rounded-3xl bg-slate-900/50 hover:bg-slate-900/80 transition-all">
      <div className="flex flex-col items-center gap-6">
        <div className="p-4 bg-cyan-500/10 rounded-full text-cyan-400">
          <Upload size={48} />
        </div>
        
        <div className="text-center">
          <h3 className="text-xl font-bold text-white mb-2">Upload a Portrait</h3>
          <p className="text-slate-400">or take a selfie to begin time travel</p>
        </div>

        <div className="flex gap-4 w-full justify-center">
            <label className="cursor-pointer bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-6 rounded-xl transition-colors shadow-lg shadow-cyan-900/20 flex items-center gap-2">
                <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileChange}
                />
                <Upload size={20} />
                Select Photo
            </label>
            
            <button 
                onClick={onCameraRequested}
                className="bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 px-6 rounded-xl transition-colors shadow-lg shadow-purple-900/20 flex items-center gap-2"
            >
                <Camera size={20} />
                Use Camera
            </button>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;
