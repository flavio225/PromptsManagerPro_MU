
import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';
import { SettingsIcon } from './icons/SettingsIcon';
import { CheckIcon } from './icons/CheckIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  openaiKey: string;
  onSaveOpenaiKey: (key: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  openaiKey,
  onSaveOpenaiKey,
}) => {
  const [tempKey, setTempKey] = useState(openaiKey);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleOpenGeminiSettings = async () => {
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
      }
    } catch (error) {
      console.error("Erreur Gemini:", error);
    }
  };

  const handleSaveGPT = () => {
    onSaveOpenaiKey(tempKey);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden transition-colors duration-300">
        <div className="p-6">
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl">
                <SettingsIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-none">Paramètres</h2>
                <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Gérez vos clés API et services</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700 rounded-full transition-all">
              <XIcon className="w-6 h-6" />
            </button>
          </header>

          <div className="space-y-6">
            {/* Section Gemini */}
            <section className="bg-slate-50 dark:bg-gray-900/50 border border-slate-100 dark:border-gray-700 p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <SparklesIcon className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-slate-800 dark:text-white">Google Gemini (Flash & Pro)</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-gray-400 mb-4 leading-relaxed">
                Utilisé pour l'amélioration automatique des prompts via l'IA. La clé est gérée de manière sécurisée par la plateforme.
              </p>
              <button 
                onClick={handleOpenGeminiSettings}
                className="w-full flex items-center justify-center gap-2 bg-white dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 font-bold py-2.5 px-4 rounded-xl border border-slate-200 dark:border-gray-600 transition-all text-sm shadow-sm"
              >
                Gérer la clé Gemini
              </button>
            </section>

            {/* Section OpenAI */}
            <section className="bg-slate-50 dark:bg-gray-900/50 border border-slate-100 dark:border-gray-700 p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-white font-black">GPT</div>
                <h3 className="font-bold text-slate-800 dark:text-white">OpenAI (GPT-4 / GPT-3.5)</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-gray-400 mb-4 leading-relaxed">
                Configurez votre clé API OpenAI pour activer les fonctionnalités de test de prompts via GPT directement dans l'application.
              </p>
              <div className="flex gap-2">
                <input 
                  type="password"
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  placeholder="sk-..."
                  className="flex-1 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-600 text-slate-900 dark:text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                />
                <button 
                  onClick={handleSaveGPT}
                  className={`flex items-center justify-center gap-2 font-bold px-6 rounded-xl transition-all shadow-lg ${
                    isSaved 
                    ? 'bg-emerald-600 text-white shadow-emerald-600/20 scale-95' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20'
                  }`}
                >
                  {isSaved ? <CheckIcon className="w-5 h-5" /> : 'Enregistrer'}
                </button>
              </div>
            </section>
          </div>

          <footer className="mt-8 text-center">
            <p className="text-[10px] text-slate-400 dark:text-gray-500">
              Vos clés sont stockées localement dans votre navigateur et ne sont jamais transmises à nos serveurs.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
