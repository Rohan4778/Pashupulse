import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Image as ImageIcon,
  UploadCloud,
  Sparkles,
  Crop,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Check,
  ShieldCheck,
  Scale,
  Activity,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { AnimalType } from '../types/farmer.types';

interface SmartPhotoUploadProps {
  photoUrl: string;
  onPhotoChange: (newUrl: string) => void;
  animalType: AnimalType;
  animalCategory?: string;
  samplePhotos: string[];
  onBreedDetected?: (breed: string) => void;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// Mock AI recognition presets by animal type / category
const AI_PRESETS: Record<string, { breed: string; bcs: string; weight: string; confidence: number }> = {
  cow: { breed: 'Gir (गीर)', bcs: '3.5 / Normal', weight: '380 - 420 kg', confidence: 96 },
  buffalo: { breed: 'Murrah (मुऱ्हा)', bcs: '4.0 / Robust', weight: '450 - 520 kg', confidence: 95 },
  goat: { breed: 'Osmanabadi (उस्मानाबादी)', bcs: '3.0 / Healthy', weight: '32 - 40 kg', confidence: 94 },
  sheep: { breed: 'Deccani (दख्खनी)', bcs: '3.0 / Healthy', weight: '28 - 36 kg', confidence: 93 },
  poultry: { breed: 'Kadaknath (कडकनाथ)', bcs: 'Optimal', weight: '1.8 - 2.4 kg', confidence: 97 },
  Horse: { breed: 'Marwari (मारवाडी)', bcs: '4.0 / Athletic', weight: '420 - 480 kg', confidence: 95 },
  Donkey: { breed: 'Spiti / Indian Donkey', bcs: '3.5 / Good', weight: '180 - 220 kg', confidence: 92 },
  Camel: { breed: 'Kachchhi Camel', bcs: '3.8 / Strong', weight: '550 - 650 kg', confidence: 96 },
  Dog: { breed: 'Mudhol Hound / Caravan', bcs: 'Healthy', weight: '22 - 28 kg', confidence: 94 },
  Cat: { breed: 'Domestic Shorthair', bcs: 'Normal', weight: '3.5 - 5 kg', confidence: 93 },
  Rabbit: { breed: 'New Zealand White', bcs: 'Healthy', weight: '3 - 4.5 kg', confidence: 91 },
  Duck: { breed: 'Indian Runner Duck', bcs: 'Optimal', weight: '1.6 - 2.2 kg', confidence: 95 },
  Turkey: { breed: 'Broad Breasted Bronze', bcs: 'Robust', weight: '8 - 14 kg', confidence: 92 },
  Pig: { breed: 'Large White Yorkshire', bcs: '4.0 / Heavy', weight: '120 - 180 kg', confidence: 94 },
  Fish: { breed: 'Rohu / Catla Carp', bcs: 'Fresh', weight: '1.5 - 3 kg', confidence: 90 },
  'Bee Colony': { breed: 'Apis cerana indica', bcs: 'Active Hive', weight: 'Multi-frame', confidence: 92 },
  'Pet Animal': { breed: 'Domestic Pet', bcs: 'Healthy', weight: 'Normal', confidence: 90 },
  'Wildlife Rescue Animal': { breed: 'Spotted Deer / Wild Specimen', bcs: 'Fair', weight: 'Variable', confidence: 91 },
  Other: { breed: 'Indigenously Adapted', bcs: 'Good', weight: 'Medium', confidence: 90 },
};

export const SmartPhotoUpload: React.FC<SmartPhotoUploadProps> = ({
  photoUrl,
  onPhotoChange,
  animalType,
  animalCategory,
  samplePhotos,
  onBreedDetected,
}) => {
  const { t } = useLanguage();
  const texts = t.farmerModule.addAnimal.smartPhoto;
  const formFields = t.farmerModule.addAnimal.fields;

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const dragDropInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string>('sample_animal_photo.jpg');
  const [fileSize, setFileSize] = useState<string>('1.2 MB');
  const [uploadSource, setUploadSource] = useState<'camera' | 'gallery' | 'dragdrop' | 'sample'>('sample');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiConfidence, setAiConfidence] = useState<number>(95);
  const [detectedBreed, setDetectedBreed] = useState<string>('Gir (गीर)');
  const [autoFilled, setAutoFilled] = useState(false);

  // Crop modal state
  const [isCropping, setIsCropping] = useState(false);
  const [cropZoom, setCropZoom] = useState<number>(1);
  const [cropRotation, setCropRotation] = useState<number>(0);

  // Determine current recognition preset
  const currentKey = animalType === 'other' ? animalCategory || 'Other' : animalType;
  const currentPreset = AI_PRESETS[currentKey] || AI_PRESETS.cow;

  // Trigger simulated AI recognition on photo change
  const runAiRecognition = useCallback(() => {
    setIsAnalyzing(true);
    setAutoFilled(false);
    const timer = setTimeout(() => {
      setAiConfidence(currentPreset.confidence);
      setDetectedBreed(currentPreset.breed);
      setIsAnalyzing(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [currentPreset]);

  useEffect(() => {
    runAiRecognition();
  }, [photoUrl, animalType, animalCategory, runAiRecognition]);

  // Handle incoming file
  const handleFile = (file: File, source: 'camera' | 'gallery' | 'dragdrop') => {
    setErrorMsg(null);

    // Validate type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext || '')) {
        setErrorMsg(texts.errorFormat);
        return;
      }
    }

    // Validate size (10 MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg(texts.errorSize);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onPhotoChange(result);
        setFileName(file.name);
        setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
        setUploadSource(source);
      } else {
        setErrorMsg(texts.errorInvalid);
      }
    };
    reader.onerror = () => {
      setErrorMsg(texts.errorInvalid);
    };
    reader.readAsDataURL(file);
  };

  // Drag & drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0], 'dragdrop');
    }
  };

  // Sample photo selection
  const handleSampleSelect = (url: string, index: number) => {
    setErrorMsg(null);
    onPhotoChange(url);
    setFileName(`sample_${animalType}_photo_${index + 1}.jpg`);
    setFileSize('1.4 MB');
    setUploadSource('sample');
  };

  // Remove / reset photo
  const handleRemovePhoto = () => {
    if (samplePhotos && samplePhotos.length > 0) {
      onPhotoChange(samplePhotos[0]);
      setFileName(`sample_${animalType}_default.jpg`);
      setFileSize('1.2 MB');
      setUploadSource('sample');
      setErrorMsg(null);
    }
  };

  // Auto-fill breed action
  const handleAutoFillBreed = () => {
    if (onBreedDetected && detectedBreed) {
      onBreedDetected(detectedBreed);
      setAutoFilled(true);
    }
  };

  // Crop & Adjust save handler
  const handleSaveCrop = () => {
    try {
      const canvas = document.createElement('canvas');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = photoUrl;

      img.onload = () => {
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        canvas.width = 600;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setIsCropping(false);
          return;
        }

        ctx.translate(300, 300);
        ctx.rotate((cropRotation * Math.PI) / 180);
        ctx.scale(cropZoom, cropZoom);

        ctx.drawImage(
          img,
          (img.naturalWidth - size) / 2,
          (img.naturalHeight - size) / 2,
          size,
          size,
          -300,
          -300,
          600,
          600
        );

        const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
        onPhotoChange(croppedDataUrl);
        setFileName('adjusted_animal_photo.jpg');
        setUploadSource('gallery');
        setIsCropping(false);
      };

      img.onerror = () => {
        setIsCropping(false);
      };
    } catch {
      setIsCropping(false);
    }
  };

  return (
    <div className="space-y-4 pt-2 border-t border-gray-100">
      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0], 'camera');
          }
          e.target.value = '';
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0], 'gallery');
          }
          e.target.value = '';
        }}
      />
      <input
        ref={dragDropInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0], 'dragdrop');
          }
          e.target.value = '';
        }}
      />

      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
            {formFields.photo} <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500">{formFields.photoHint}</p>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          Max 10 MB • JPG / PNG / WEBP
        </span>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Primary Mobile-Friendly Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {/* Camera Button */}
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border-2 border-emerald-300/80 text-emerald-900 shadow-2xs hover:shadow-xs transition-all flex flex-col items-center justify-center text-center gap-1 group active:scale-98"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5" />
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-emerald-950 mt-1">
            📷 {texts.takePhoto}
          </span>
          <span className="text-[10px] text-emerald-700 font-medium">
            {texts.takePhotoSub}
          </span>
        </button>

        {/* Gallery Button */}
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border-2 border-blue-300/80 text-blue-900 shadow-2xs hover:shadow-xs transition-all flex flex-col items-center justify-center text-center gap-1 group active:scale-98"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <ImageIcon className="w-5 h-5" />
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-blue-950 mt-1">
            🖼️ {texts.gallery}
          </span>
          <span className="text-[10px] text-blue-700 font-medium">
            {texts.gallerySub}
          </span>
        </button>
      </div>

      {/* Desktop Drag & Drop Area */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => dragDropInputRef.current?.click()}
        className={`p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all flex items-center justify-center gap-3 text-center ${
          isDragging
            ? 'border-brand-teal bg-brand-soft/70 shadow-xs scale-[1.01]'
            : 'border-gray-200 bg-gray-50/70 hover:bg-gray-100/70 hover:border-gray-300'
        }`}
      >
        <UploadCloud className="w-5 h-5 text-brand-medium shrink-0" />
        <div className="text-left">
          <p className="text-xs font-bold text-gray-800">
            📁 {texts.dragDrop}
          </p>
          <p className="text-[11px] text-gray-500">{texts.dragDropSub}</p>
        </div>
      </div>

      {/* Sample Photos Strip */}
      {samplePhotos && samplePhotos.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-600">
            <span>🐄 {texts.samplePhotos}</span>
            <span className="text-gray-400 font-normal">{texts.samplePhotosSub}</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {samplePhotos.map((sUrl, idx) => {
              const isSelected = photoUrl === sUrl;
              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleSampleSelect(sUrl, idx)}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    isSelected
                      ? 'border-brand-deep ring-2 ring-brand-teal shadow-xs scale-105'
                      : 'border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={sUrl}
                    alt={`Sample ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-brand-deep/30 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-white drop-shadow-sm" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Large Image Preview & Actions Card */}
      <div className="bg-gray-50/80 rounded-2xl border border-gray-200 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-brand-teal shadow-xs shrink-0 bg-gray-100">
            <img
              src={photoUrl}
              alt="Selected Animal"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 space-y-2 w-full">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-900 truncate max-w-[200px]">
                  {fileName}
                </span>
                <span className="text-[10px] font-mono text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                  {fileSize}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {uploadSource === 'sample' ? texts.statusSample : texts.statusUploaded}
                </span>
              </div>
            </div>

            {/* Quick Actions Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-800 text-xs font-bold border border-gray-200 shadow-2xs transition-colors"
              >
                <RefreshCw className="w-3 h-3 text-brand-medium" />
                <span>{texts.changePhoto}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCropZoom(1);
                  setCropRotation(0);
                  setIsCropping(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-800 text-xs font-bold border border-gray-200 shadow-2xs transition-colors"
              >
                <Crop className="w-3 h-3 text-brand-medium" />
                <span>{texts.cropPhoto}</span>
              </button>

              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                title={texts.removePhoto}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* AI Animal Recognition Card (Demo & Future-Ready) */}
        <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white rounded-xl border border-emerald-200/80 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-emerald-900 font-extrabold text-xs">
              <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
              <span>{texts.aiRecognitionTitle}</span>
            </div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200">
              {texts.aiConfidence}: {aiConfidence}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2 bg-white/90 rounded-lg border border-emerald-100">
              <span className="text-[10px] text-gray-400 block font-medium uppercase">
                {texts.aiDetectedAnimal}
              </span>
              <span className="font-bold text-gray-900 capitalize truncate block">
                {isAnalyzing ? '...' : animalCategory || animalType}
              </span>
            </div>

            <div className="p-2 bg-white/90 rounded-lg border border-emerald-100">
              <span className="text-[10px] text-gray-400 block font-medium uppercase">
                {texts.aiDetectedBreed}
              </span>
              <span className="font-bold text-emerald-900 truncate block">
                {isAnalyzing ? '...' : detectedBreed}
              </span>
            </div>

            <div className="p-2 bg-white/90 rounded-lg border border-emerald-100">
              <span className="text-[10px] text-gray-400 block font-medium uppercase">
                {texts.aiBcsScore}
              </span>
              <span className="font-bold text-gray-800 truncate block">
                {isAnalyzing ? '...' : currentPreset.bcs}
              </span>
            </div>

            <div className="p-2 bg-white/90 rounded-lg border border-emerald-100">
              <span className="text-[10px] text-gray-400 block font-medium uppercase">
                {texts.aiWeightEst}
              </span>
              <span className="font-bold text-gray-800 truncate block">
                {isAnalyzing ? '...' : currentPreset.weight}
              </span>
            </div>
          </div>

          {/* AI Future-Ready Health Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-100/60">
            <div className="flex items-center gap-2 text-[10px] text-emerald-800 font-semibold">
              <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <Activity className="w-3 h-3 text-emerald-600" />
                {texts.aiDiseaseCheck}: Clear
              </span>
              <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                {texts.aiQuality}: HD
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <Scale className="w-3 h-3 text-emerald-600" />
                Biometric Ready
              </span>
            </div>

            {onBreedDetected && (
              <button
                type="button"
                onClick={handleAutoFillBreed}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shadow-2xs ${
                  autoFilled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300'
                }`}
              >
                {autoFilled ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Auto-filled!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>{texts.aiAutoFillBreed}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Crop & Adjust Modal */}
      {isCropping && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Crop className="w-4 h-4 text-brand-medium" />
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">
                  {texts.cropTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCropping(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Crop Canvas Viewport */}
            <div className="relative w-full h-64 bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={photoUrl}
                alt="Crop preview"
                style={{
                  transform: `scale(${cropZoom}) rotate(${cropRotation}deg)`,
                  transition: 'transform 0.15s ease-out',
                }}
                className="max-h-full max-w-full object-contain"
              />
              <div className="absolute inset-4 border border-white/40 border-dashed rounded-xl pointer-events-none" />
            </div>

            {/* Crop Controls */}
            <div className="space-y-3 text-xs bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
              {/* Zoom Slider */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 font-bold text-gray-700">
                  <ZoomIn className="w-3.5 h-3.5 text-gray-500" />
                  <span>{texts.zoom}: {cropZoom.toFixed(1)}x</span>
                </div>
                <div className="flex items-center gap-2 flex-1 max-w-[180px]">
                  <button
                    type="button"
                    onClick={() => setCropZoom((prev) => Math.max(1, prev - 0.2))}
                    className="p-1 rounded-md bg-white border border-gray-200 text-gray-600"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={cropZoom}
                    onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setCropZoom((prev) => Math.min(3, prev + 0.2))}
                    className="p-1 rounded-md bg-white border border-gray-200 text-gray-600"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Rotation Button */}
              <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
                <span className="font-bold text-gray-700">{texts.rotate}</span>
                <button
                  type="button"
                  onClick={() => setCropRotation((prev) => (prev + 90) % 360)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold shadow-2xs hover:bg-gray-100"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{cropRotation}°</span>
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsCropping(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                {texts.cancelCrop}
              </button>
              <button
                type="button"
                onClick={handleSaveCrop}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                {texts.applyCrop}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

