import { useState } from 'react';
import { 
  Sparkles, 
  Camera, 
  User, 
  Shirt, 
  Eye, 
  Gem, 
  Sun, 
  Compass, 
  RefreshCw, 
  Check, 
  Trash2, 
  Key, 
  EyeOff,
  AlertTriangle,
  Upload,
  Info,
  FileJson
} from 'lucide-react';

// Tipos de TypeScript
interface CategoryData {
  description: string;
  imageBase64: string | null;
  fileName: string;
  status: 'idle' | 'analyzing' | 'success' | 'error';
  error: string | null;
}

interface CategoriesState {
  modelo: CategoryData;
  pose: CategoryData;
  outfit_completo: CategoryData;
  gafas: CategoryData;
  accesorios: CategoryData;
  ambiente: CategoryData;
  iluminacion: CategoryData;
  perspectiva: CategoryData;
}

interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface CategoryConfig {
  label: string;
  icon: React.ForwardRefExoticComponent<any>;
  color: string;
  borderColor: string;
  focusColor: string;
  placeholder: string;
  prompt: string;
}

// Las 8 categorías fotográficas optimizadas para ChatGPT DALL-E 3 y Midjourney
const CATEGORIES_CONFIG: Record<string, CategoryConfig> = {
  modelo: {
    label: 'Modelo / Sujeto',
    icon: User,
    color: 'from-blue-500 to-indigo-600',
    borderColor: 'group-hover:border-blue-500/30',
    focusColor: 'focus:border-blue-500',
    placeholder: 'Esperando análisis automático... (Generará los microdetalles del sujeto)',
    prompt: 'Analyze the main subject in extreme photographic detail. Describe precise age, detailed ethnicity, facial symmetry, bone structure, skin texture (pores, blemishes, matte or dewy finish), exact eye color/iridology, lip shape, precise hair styling down to individual strands, hair color tones, and emotional expression. Output must be in highly detailed, descriptive, technical English, avoiding generic terms.'
  },
  pose: {
    label: 'Pose / Acción',
    icon: Sparkles,
    color: 'from-purple-500 to-pink-600',
    borderColor: 'group-hover:border-purple-500/30',
    focusColor: 'focus:border-purple-500',
    placeholder: 'Esperando análisis automático... (Generará la postura exacta del esqueleto)',
    prompt: 'Describe the exact skeletal pose, body angle relative to the lens, weight distribution, tilt of the head, shoulder alignment, and precise hand and finger positioning. Focus entirely on anatomical structure and physical tension. Output in highly precise, technical English.'
  },
  outfit_completo: {
    label: 'Outfit Completo',
    icon: Shirt,
    color: 'from-pink-500 to-rose-600',
    borderColor: 'group-hover:border-pink-500/30',
    focusColor: 'focus:border-pink-500',
    placeholder: 'Esperando análisis automático... (Generará las especificaciones textiles precisas)',
    prompt: 'Identify and describe every single garment, layering hierarchy, fabric weave, textile weight, fold drape, seams, and exact colors. Specify textures (matte, glossy, metallic, satin, rough, knit) and fashion style. Output in descriptive, highly detailed English.'
  },
  gafas: {
    label: 'Gafas / Lentes',
    icon: Eye,
    color: 'from-amber-500 to-orange-600',
    borderColor: 'group-hover:border-amber-500/30',
    focusColor: 'focus:border-amber-500',
    placeholder: 'Esperando análisis automático... (Generará especificaciones de óptica y rostro) o "None"',
    prompt: 'Analyze eyewear or facial gear in close-up detail. Describe frame shape, material (such as acetate, titanium, or polished metal), hinge details, nose pads, lens tint percentage, reflection mappings, and how they sit on the nose. If the subject is not wearing glasses, write exactly: "None". Output in precise English.'
  },
  accesorios: {
    label: 'Accesorios',
    icon: Gem,
    color: 'from-teal-500 to-emerald-600',
    borderColor: 'group-hover:border-teal-500/30',
    focusColor: 'focus:border-teal-500',
    placeholder: 'Esperando análisis automático... (Generará especificaciones de joyería, bolsos o tecnología) o "None"',
    prompt: 'Identify jewelry, bags, hats, tattoos, or tech gear visible on the subject. Describe materials (oxidized silver, brushed gold, distressed leather), clasp details, scale, and placement relative to the body. If none, write exactly: "None". Output in English.'
  },
  ambiente: {
    label: 'Ambiente / Entorno',
    icon: Compass,
    color: 'from-emerald-500 to-cyan-600',
    borderColor: 'group-hover:border-emerald-500/30',
    focusColor: 'focus:border-emerald-500',
    placeholder: 'Esperando análisis automático... (Generará los detalles del primer, medio y fondo de la escena)',
    prompt: 'Describe the foreground, midground, and background spaces in detail. Detail architectural style, physical elements, weather, atmosphere (humidity, fog, haze), dust motes, depth cues, and color palettes of the environment. Output in rich, spatial English.'
  },
  iluminacion: {
    label: 'Iluminación',
    icon: Sun,
    color: 'from-yellow-500 to-amber-600',
    borderColor: 'group-hover:border-yellow-500/30',
    focusColor: 'focus:border-yellow-500',
    placeholder: 'Esperando análisis automático... (Generará mapeo de iluminación cinematográfica)',
    prompt: 'Provide a technical lighting breakdown. Identify key, fill, and rim light positioning, light ratios, color temperature in Kelvin or descriptive tones (e.g., warm amber 3000K key, cool teal 6000K rim), shadow hardness, specular bloom, and volumetric beams. Output in cinematic English.'
  },
  perspectiva: {
    label: 'Perspectiva / Cámara',
    icon: Camera,
    color: 'from-indigo-500 to-violet-600',
    borderColor: 'group-hover:border-indigo-500/30',
    focusColor: 'focus:border-indigo-500',
    placeholder: 'Esperando análisis automático... (Generará lente, focal y profundidad de campo)',
    prompt: 'Analyze composition and optics. Specify camera angle (low, eye-level, high, dutch angle), camera shot (close-up, medium shot, extreme close-up), exact lens focal length representation (e.g., 85mm f/1.4 prime lens), camera model aesthetic, depth of field (creamy bokeh, sharp focus plane on the iris), and composition lines. Output in technical photographic English.'
  }
};

// Estado inicial para las categorías
const initialCategoriesState: CategoriesState = {
  modelo: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  pose: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  outfit_completo: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  gafas: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  accesorios: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  ambiente: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  iluminacion: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null },
  perspectiva: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null }
};

export default function App() {
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [generatedJson, setGeneratedJson] = useState<string | null>(null);
  const [showKeyPassword, setShowKeyPassword] = useState<boolean>(false);
  const [isCompressing, setIsCompressing] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });
  const [] = useState<string>('dalle3');

  // Estado de la API Key estrictamente en memoria
  const [apiKey, setApiKey] = useState<string>('');

  const [categories, setCategories] = useState<CategoriesState>(initialCategoriesState);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success'): void => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  const handleApiKeyChange = (value: string): void => {
    setApiKey(value.trim());
  };

  // Compresión ultrarrápida del lado del cliente
  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.80);
            resolve(compressedDataUrl);
          } else {
            reject(new Error('No se pudo obtener el contexto del canvas'));
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleImageUploadAndAnalyze = async (catKey: string, file: File): Promise<void> => {
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      showToast('Por favor, selecciona un archivo de imagen válido.', 'error');
      return;
    }

    if (!apiKey) {
      showToast('Por favor, ingresa tu API Key al principio de la página primero.', 'error');
      return;
    }

    setIsCompressing(prev => ({ ...prev, [catKey]: true }));
    
    try {
      const compressedBase64 = await compressImageFile(file);
      setIsCompressing(prev => ({ ...prev, [catKey]: false }));

      setCategories(prev => ({
        ...prev,
        [catKey]: {
          ...prev[catKey as keyof CategoriesState],
          imageBase64: compressedBase64,
          fileName: file.name,
          status: 'analyzing',
          error: null
        }
      }));

      // Lanzar análisis inmediato
      await executeAnalysis(catKey, compressedBase64);
    } catch (error) {
      console.error("Error al procesar la imagen:", error);
      setIsCompressing(prev => ({ ...prev, [catKey]: false }));
      showToast('Error al optimizar el tamaño de la imagen.', 'error');
    }
  };

  const fetchWithBackoff = async (url: string, options: RequestInit, retries = 3, delay = 1000): Promise<any> => {
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error?.message || `Error HTTP: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (retries <= 0) throw error;
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithBackoff(url, options, retries - 1, delay * 1.5);
    }
  };

  const executeAnalysis = async (catKey: string, imageBase64Data: string): Promise<void> => {
    const matches = imageBase64Data.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!matches || matches.length < 3) {
      setCategories(prev => ({
        ...prev,
        [catKey]: { ...prev[catKey as keyof CategoriesState], status: 'error', error: 'Formato de imagen corrupto.' }
      }));
      return;
    }

    const mimeType = matches[1];
    const base64Clean = matches[2];
    const promptText = CATEGORIES_CONFIG[catKey]?.prompt;

    if (!promptText) {
      setCategories(prev => ({
        ...prev,
        [catKey]: { ...prev[catKey as keyof CategoriesState], status: 'error', error: 'Categoría no encontrada.' }
      }));
      return;
    }

    const targetModels = ['gemini-2.5-flash', 'gemini-1.5-flash'];
    let analysisSuccess = false;
    let finalError = 'Error de procesamiento de la IA.';

    for (const modelName of targetModels) {
      if (analysisSuccess) break;

      try {
        const payload = {
          contents: [{
            role: "user",
            parts: [
              { text: promptText },
              { inlineData: { mimeType: mimeType, data: base64Clean } }
            ]
          }]
        };

        const headers: Record<string, string> = { 
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey 
        };

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

        const result = await fetchWithBackoff(url, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify(payload)
        });

        const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (responseText) {
          setCategories(prev => ({
            ...prev,
            [catKey]: {
              ...prev[catKey as keyof CategoriesState],
              description: responseText.trim(),
              status: 'success'
            }
          }));
          showToast(`${CATEGORIES_CONFIG[catKey]?.label || catKey} analizado correctamente.`, 'success');
          analysisSuccess = true;
          break;
        }
      } catch (err) {
        const error = err as Error;
        console.warn(`Intento fallido con ${modelName}:`, error.message);
        finalError = error.message;
      }
    }

    if (!analysisSuccess) {
      if (finalError.toLowerCase().includes("credentials") || 
          finalError.toLowerCase().includes("key") || 
          finalError.toLowerCase().includes("401") || 
          finalError.toLowerCase().includes("invalid")) {
        finalError = "Clave de API inválida o bloqueada. Revisa el campo superior.";
      }

      setCategories(prev => ({
        ...prev,
        [catKey]: {
          ...prev[catKey as keyof CategoriesState],
          status: 'error',
          error: finalError
        }
      }));
      showToast(`Error en: ${CATEGORIES_CONFIG[catKey]?.label || catKey}`, 'error');
    }
  };

  const handleClearCategory = (catKey: string): void => {
    setCategories(prev => ({
      ...prev,
      [catKey]: { description: '', imageBase64: null, fileName: '', status: 'idle', error: null }
    }));
    showToast(`Módulo de ${CATEGORIES_CONFIG[catKey]?.label || catKey} limpio.`, 'info');
  };

  const handleResetAll = (): void => {
    setCategories(initialCategoriesState);
    setGeneratedJson(null);
    setConfirmReset(false);
    showToast('Tablero de composición reiniciado completamente.', 'info');
  };

  const generateJSON = (): string => {
    const jsonOutput: Record<string, string> = {};
    Object.keys(categories).forEach(key => {
      const categoryData = categories[key as keyof CategoriesState];
      jsonOutput[key] = categoryData.description || '';
    });
    return JSON.stringify(jsonOutput, null, 2);
  };

  const handleCopyToClipboard = (text: string, alertMsg: string): void => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast(alertMsg, 'success');
    } catch (err) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(alertMsg, 'success'))
        .catch(() => showToast('Error al copiar automáticamente.', 'error'));
    }
  };

  const handleGenerateAndCopy = (): void => {
    const rawJson = generateJSON();
    setGeneratedJson(rawJson);
    handleCopyToClipboard(rawJson, '¡JSON generado y copiado automáticamente al portapapeles!');
  };


  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Forzar color de fondo Slate 950 en toda la ventana del navegador */}
      <style>{`
        html, body, #root {
          background-color: #020617 !important;
          margin: 0;
          padding: 0;
          min-height: 100vh;
          width: 100%;
        }
      `}</style>

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl 'bg-gradient-to-tr' from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileJson className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold 'bg-gradient-to-r' from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
                PromptCraft Studio
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">Analizador de Imágenes Instantáneo para Prompts</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-indigo-950/40 border border-indigo-500/30 px-2.5 py-1 rounded-lg text-[10px] font-bold text-indigo-300 uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" />
              <span>Compresor Inteligente Activo</span>
            </div>

            {confirmReset ? (
              <div className="flex items-center gap-1.5 bg-slate-900 border border-rose-500/30 p-0.5 rounded-lg">
                <button
                  onClick={handleResetAll}
                  className="px-2 py-1 text-[10px] font-bold text-rose-400 hover:bg-rose-500/10 rounded-md transition-all"
                >
                  Sí, borrar
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 text-[10px] font-bold text-slate-400 hover:bg-slate-800 rounded-md transition-all"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-800 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-700 text-slate-300 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-2 fade-in duration-200">
          <div className={`px-4 py-2 rounded-lg shadow-lg text-sm font-medium ${
            toast.type === 'success' ? 'bg-emerald-500/90 text-white' :
            toast.type === 'error' ? 'bg-rose-500/90 text-white' :
            'bg-indigo-500/90 text-white'
          }`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 flex flex-col gap-6">

        {/* API Key Configuration Bar at the Very Top */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-slate-200">Clave API de Gemini</h3>
                <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 font-bold uppercase tracking-wider">
                  Volátil (En Memoria)
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Por motivos de seguridad, esta clave solo reside en memoria y **nunca se guardará**. Al recargar se borrará automáticamente para evitar filtraciones en repositorios.
              </p>
            </div>
          </div>
          
          <div className="w-full md:w-auto flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <input
              type={showKeyPassword ? "text" : "password"}
              placeholder="Introduce tu API Key..."
              value={apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              className="w-full md:w-80 px-3 py-1.5 text-xs rounded-md bg-transparent text-slate-300 focus:outline-none placeholder-slate-700 font-mono"
            />
            <button
              onClick={() => setShowKeyPassword(!showKeyPassword)}
              className="p-1.5 text-slate-500 hover:text-slate-300 transition-colors"
              title="Mostrar/Ocultar clave"
            >
              {showKeyPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Info label compacta */}
        <div className="flex items-center gap-2 bg-slate-900/20 border border-slate-800 p-3 rounded-xl text-xs text-slate-400">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Sube una imagen de referencia en cualquier categoría. La compresión automática reducirá las dimensiones para que el análisis de la IA tome **solo de 1 a 2 segundos**.</span>
        </div>

        {/* Grid of Cards (The Composition Board) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(CATEGORIES_CONFIG).map(([key, config]) => {
            const data = categories[key as keyof CategoriesState];
            const Icon = config.icon;
            const compressing = isCompressing[key];

            return (
              <div 
                key={key}
                className={`bg-slate-900/30 border rounded-xl p-3 flex flex-col gap-2.5 transition-all group hover:bg-slate-900/50 ${
                  data.status === 'analyzing' || compressing ? 'border-indigo-500/50 shadow-md shadow-indigo-500/5' :
                  data.status === 'success' ? 'border-emerald-500/20' :
                  data.status === 'error' ? 'border-rose-500/40' : 'border-slate-800'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <div className={`w-7 h-7 rounded-lg bg-linear-to-tr ${config.color} flex items-center justify-center text-white shrink-0 shadow-sm`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-200 truncate">{config.label}</span>
                  </div>

                  {/* Botón reset individual */}
                  {data.imageBase64 && (
                    <button
                      onClick={() => handleClearCategory(key)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 transition-colors"
                      title="Limpiar"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Dropzone & Preview Compacto Integrado */}
                <div className="relative">
                  {!data.imageBase64 ? (
                    <label className="h-20 flex flex-col items-center justify-center border border-dashed border-slate-700 hover:border-indigo-500/40 bg-slate-950/40 hover:bg-slate-950/80 rounded-lg cursor-pointer p-2 transition-all">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUploadAndAnalyze(key, file);
                          }
                        }}
                      />
                      {compressing ? (
                        <div className="flex flex-col items-center gap-1">
                          <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                          <span className="text-[8px] text-indigo-300 font-bold">OPTIMIZANDO...</span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 mb-1" />
                          <span className="text-[10px] font-semibold text-slate-400">Arrastrar o Subir</span>
                        </>
                      )}
                    </label>
                  ) : (
                    <div className="relative h-20 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center">
                      <img
                        src={data.imageBase64}
                        alt={config.label}
                        className="w-full h-full object-cover opacity-70"
                      />
                      
                      {/* Estado Overlay */}
                      <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center p-2 text-center font-mono">
                        {data.status === 'analyzing' && (
                          <div className="flex flex-col items-center gap-1">
                            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                            <span className="text-[9px] text-indigo-300 font-bold tracking-wider">ANALIZANDO...</span>
                          </div>
                        )}
                        {data.status === 'success' && (
                          <div className="flex flex-col items-center gap-0.5">
                            <Check className="w-4 h-4 text-emerald-400 bg-emerald-950/80 rounded-full p-0.5" />
                            <span className="text-[9px] text-emerald-300 font-semibold">Listo</span>
                            <label className="text-[8px] text-indigo-400 hover:underline cursor-pointer">
                              Cambiar
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleImageUploadAndAnalyze(key, file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        )}
                        {data.status === 'error' && (
                          <div className="flex flex-col items-center gap-0.5 w-full px-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                            <span className="text-[8px] text-rose-300 truncate font-mono max-w-full" title={data.error || undefined}>Error de IA</span>
                            <button
                              onClick={() => data.imageBase64 && executeAnalysis(key, data.imageBase64)}
                              className="text-[8px] text-white underline hover:text-slate-300"
                            >
                              Reintentar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cuadro de texto compacto resultante */}
                <textarea
                  value={data.description}
                  onChange={(e) => {
                    setCategories(prev => ({
                      ...prev,
                      [key]: { ...prev[key as keyof CategoriesState], description: e.target.value }
                    }));
                  }}
                  placeholder={config.placeholder}
                  className={`w-full h-24 p-2 rounded-lg bg-slate-950/80 border border-slate-700 text-[11px] leading-relaxed text-slate-300 focus:outline-none focus:ring-1 ${config.focusColor} placeholder-slate-700 font-mono resize-none`}
                />
              </div>
            );
          })}
        </div>

        {/* Botón de Generación y Copiado Directo */}
        <div className="flex justify-center py-2">
          <button
            onClick={handleGenerateAndCopy}
            className="w-full sm:w-auto px-8 py-3.5 bg-linear-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs tracking-wider rounded-xl shadow-xl shadow-indigo-500/10 flex items-center justify-center gap-2 transition-all transform active:scale-95 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>GENERAR Y COPIAR JSON</span>
          </button>
        </div>

        {/* Results Panels - Always Visible underneath/integrated directly in the same page flow */}
        {generatedJson && (
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <FileJson className="w-4 h-4 text-indigo-400" />
                  ESTRUCTURA JSON GENERADA
                </h3>
              </div>
              <button
                onClick={() => handleCopyToClipboard(generatedJson, 'JSON copiado al portapapeles')}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Copiar JSON
              </button>
            </div>
            <pre className="text-[10px] font-mono text-slate-300 bg-slate-950/50 p-3 rounded-lg overflow-x-auto max-h-64">
              {generatedJson}
            </pre>
          </div>
        )}
      </main>
    </div>
  );
}