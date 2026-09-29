import React, { useState, useRef } from 'react';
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
  AlertTriangle,
  X,
  RefreshCw,
  Check,
  Loader2,
  Eye,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { AnimalType } from '../types/farmer.types';
import { animalApi, AnimalImageAnalysisResult } from '../../../services/api/animalApi';

interface SmartPhotoUploadProps {
  photoUrl: string;
  onPhotoChange: (newUrl: string) => void;
  animalType: AnimalType;
  animalCategory?: string;
  onBreedDetected?: (breed: string) => void;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (aligned with backend limit)
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const SmartPhotoUpload: React.FC<SmartPhotoUploadProps> = ({
  photoUrl,
  onPhotoChange,
  animalType,
  animalCategory,
  onBreedDetected,
}) => {
  const { t } = useLanguage();
  const texts = t.farmerModule.addAnimal.smartPhoto;
  const formFields = t.farmerModule.addAnimal.fields;

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const dragDropInputRef = useRef<HTMLInputElement | null>(null);
  const lastFileRef = useRef<File | Blob | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [uploadSource, setUploadSource] = useState<'camera' | 'gallery' | 'dragdrop' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Real AI Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnimalImageAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [suggestionApplied, setSuggestionApplied] = useState(false);

  // Crop modal state
  const [isCropping, setIsCropping] = useState(false);
  const [cropZoom, setCropZoom] = useState<number>(1);
  const [cropRotation, setCropRotation] = useState<number>(0);

  // Trigger real backend multimodal image analysis
  const executeAnalysis = async (fileOrBlob: File | Blob) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setSuggestionApplied(false);
    lastFileRef.current = fileOrBlob;

    try {
      const response = await animalApi.analyzeImage(fileOrBlob);
      if (response && response.success && response.data) {
        setAnalysisResult(response.data);
      } else {
        setAnalysisError('AI image analysis unavailable. You can continue registration manually.');
      }
    } catch (err: any) {
      console.warn('[SmartPhotoUpload] Image analysis failed:', err);
      setAnalysisError(
        err?.message?.includes('temporarily unavailable')
          ? 'AI image analysis service temporarily unavailable. You can continue registration manually.'
          : 'AI image analysis unavailable. You can continue registration manually.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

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

    // Validate size (5 MB limit)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('Image size exceeds maximum allowed limit of 5MB.');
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
        executeAnalysis(file);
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

  // Remove / reset photo
  const handleRemovePhoto = () => {
    onPhotoChange('');
    setFileName('');
    setFileSize('');
    setUploadSource(null);
    setErrorMsg(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    setSuggestionApplied(false);
    lastFileRef.current = null;
  };

  // Breed suggestion click handler
  const handleApplyBreedSuggestion = () => {
    if (onBreedDetected && analysisResult?.possibleBreed) {
      onBreedDetected(analysisResult.possibleBreed);
      setSuggestionApplied(true);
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

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
              onPhotoChange(croppedDataUrl);
              setFileName('adjusted_animal_photo.jpg');
              setFileSize(`${(blob.size / (1024 * 1024)).toFixed(2)} MB`);
              setUploadSource('gallery');
              setIsCropping(false);
              executeAnalysis(blob);
            } else {
              setIsCropping(false);
            }
          },
          'image/jpeg',
          0.92
        );
      };

      img.onerror = () => {
        setIsCropping(false);
      };
    } catch {
      setIsCropping(false);
    }
  };

  const getConfidenceBadgeColor = (confidence?: string) => {
    switch (confidence) {
      case 'HIGH':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'MODERATE':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'LOW':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getImageQualityBadgeColor = (quality?: string) => {
    switch (quality) {
      case 'GOOD':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'FAIR':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'POOR':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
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
          <p className="text-xs text-gray-500">
            Upload from device gallery or take a photo with camera
          </p>
        </div>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          Max 5 MB • JPG / PNG / WEBP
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

      {/* Primary Action Buttons */}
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

      {/* Selected Image Preview & Actions Card */}
      {photoUrl && (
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
                    {fileName || 'animal_photo.jpg'}
                  </span>
                  {fileSize && (
                    <span className="text-[10px] font-mono text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                      {fileSize}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {uploadSource === 'camera' ? texts.takePhoto : texts.statusUploaded}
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

          {/* REAL AI Animal Recognition Card */}
          <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white rounded-xl border border-emerald-200/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-950 font-extrabold text-xs">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI-Assisted Image Analysis</span>
              </div>
              {analysisResult?.breedConfidence && !isAnalyzing && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getConfidenceBadgeColor(
                    analysisResult.breedConfidence
                  )}`}
                >
                  Confidence: {analysisResult.breedConfidence}
                </span>
              )}
            </div>

            {/* Loading State */}
            {isAnalyzing && (
              <div className="p-4 rounded-xl bg-white/80 border border-emerald-100 flex items-center justify-center gap-2.5 text-xs text-emerald-800 font-semibold animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Analyzing image with Gemini Vision...</span>
              </div>
            )}

            {/* Error / Fallback State */}
            {!isAnalyzing && analysisError && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{analysisError}</span>
                </div>
                {lastFileRef.current && (
                  <button
                    type="button"
                    onClick={() => lastFileRef.current && executeAnalysis(lastFileRef.current)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 underline"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry Analysis</span>
                  </button>
                )}
              </div>
            )}

            {/* Real Gemini Analysis Results */}
            {!isAnalyzing && analysisResult && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 bg-white/95 rounded-lg border border-emerald-100">
                    <span className="text-[10px] text-gray-500 block font-medium uppercase tracking-wider">
                      Species / Category
                    </span>
                    <span className="font-bold text-gray-900 capitalize truncate block mt-0.5">
                      {analysisResult.species || animalCategory || animalType}
                    </span>
                  </div>

                  <div className="p-2.5 bg-white/95 rounded-lg border border-emerald-100">
                    <span className="text-[10px] text-gray-500 block font-medium uppercase tracking-wider">
                      Possible Breed
                    </span>
                    <span className="font-bold text-emerald-900 truncate block mt-0.5">
                      {analysisResult.possibleBreed || 'Not Distinguishable'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-white/95 rounded-lg border border-emerald-100 col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-gray-500 block font-medium uppercase tracking-wider">
                      Image Quality
                    </span>
                    <span
                      className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded border mt-0.5 ${getImageQualityBadgeColor(
                        analysisResult.imageQuality
                      )}`}
                    >
                      {analysisResult.imageQuality || 'FAIR'}
                    </span>
                  </div>
                </div>

                {/* Visible Physical Observations */}
                {analysisResult.visibleObservations && analysisResult.visibleObservations.length > 0 && (
                  <div className="p-2.5 bg-white/95 rounded-lg border border-emerald-100 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-gray-700 font-bold text-[11px]">
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Visible Observations</span>
                    </div>
                    <ul className="list-disc list-inside space-y-0.5 text-gray-600 text-[11px]">
                      {analysisResult.visibleObservations.map((obs, idx) => (
                        <li key={idx} className="leading-snug">
                          {obs}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Limitations / Disclaimers */}
                {analysisResult.limitations && analysisResult.limitations.length > 0 && (
                  <div className="text-[10px] text-gray-500 italic space-y-0.5">
                    {analysisResult.limitations.map((lim, idx) => (
                      <p key={idx}>• {lim}</p>
                    ))}
                  </div>
                )}

                {/* Breed Suggestion Action (Only if breed distinguishable and confidence MODERATE or HIGH) */}
                {analysisResult.possibleBreed &&
                  (analysisResult.breedConfidence === 'MODERATE' || analysisResult.breedConfidence === 'HIGH') &&
                  onBreedDetected && (
                    <div className="pt-2 border-t border-emerald-100/80 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-950">
                        Suggested breed: <strong className="text-emerald-800">{analysisResult.possibleBreed}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={handleApplyBreedSuggestion}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs ${
                          suggestionApplied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        {suggestionApplied ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Applied!</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 text-emerald-600" />
                            <span>Use suggestion</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                {/* Clinical Safety Disclaimer */}
                <div className="pt-1 text-[10px] text-gray-500 flex items-center gap-1.5 border-t border-emerald-100/60">
                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>
                    {analysisResult.disclaimer || 'Preliminary AI observation — verify with a veterinarian.'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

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
                  <span>
                    {texts.zoom}: {cropZoom.toFixed(1)}x
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-1 max-w-[180px]">
                  <button
                    type="button"
                    onClick={() => setCropZoom((prev) => Math.max(0.5, prev - 0.2))}
                    className="p-1 rounded bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.1"
                    value={cropZoom}
                    onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                    className="w-full accent-brand-teal"
                  />
                  <button
                    type="button"
                    onClick={() => setCropZoom((prev) => Math.min(3, prev + 0.2))}
                    className="p-1 rounded bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Rotation Slider */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 font-bold text-gray-700">
                  <RotateCw className="w-3.5 h-3.5 text-gray-500" />
                  <span>
                    {texts.rotate}: {cropRotation}°
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCropRotation((prev) => (prev + 90) % 360)}
                  className="px-3 py-1 rounded bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-[11px]"
                >
                  +90°
                </button>
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsCropping(false)}
                className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 text-xs font-bold transition-colors"
              >
                {texts.cancelCrop}
              </button>
              <button
                type="button"
                onClick={handleSaveCrop}
                className="px-5 py-2 rounded-xl bg-brand-teal hover:bg-brand-medium text-white text-xs font-bold shadow-xs transition-colors"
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
