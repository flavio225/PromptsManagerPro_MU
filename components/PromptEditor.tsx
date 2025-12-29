
import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Prompt, Category } from '../types';
import { CopyIcon } from './icons/CopyIcon';
import { CheckIcon } from './icons/CheckIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { TrashIcon } from './icons/TrashIcon';
import { HeartIcon } from './icons/HeartIcon';
import { DuplicateIcon } from './icons/DuplicateIcon';
import { XIcon } from './icons/XIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import Modal from './Modal';
import { GoogleGenAI } from "@google/genai";

interface PromptEditorProps {
  prompt: Prompt;
  categories: Category[];
  allTags: string[];
  onSave: (prompt: Prompt) => void;
  onDelete: (promptId: string) => void;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
}

const PromptEditor: React.FC<PromptEditorProps> = ({ prompt, categories, allTags, onSave, onDelete, onBack, onToggleFavorite }) => {
  const [editedPrompt, setEditedPrompt] = useState<Prompt>(prompt);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<number | null>(null);

  // Sync editedPrompt when prompt prop changes
  useEffect(() => {
    setEditedPrompt(prompt);
    setVariableValues({});
    setIsSaved(false);
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }
  }, [prompt.id]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const variables = useMemo(() => {
    const regex = /{{\s*(\w+)\s*}}/g;
    const matches = editedPrompt.content.match(regex) || [];
    const uniqueMatches = Array.from(new Set(matches));
    return uniqueMatches.map((v: string) => v.replace(/{{\s*|\s*}}/g, ''));
  }, [editedPrompt.content]);

  const finalPrompt: string = useMemo(() => {
    return editedPrompt.content.replace(/{{\s*(\w+)\s*}}/g, (match: string, variableName: string) => {
      return variableValues[variableName] || match;
    });
  }, [editedPrompt.content, variableValues]);
  
  const handleVariableChange = (variable: string, value: string) => {
    setVariableValues(prev => ({ ...prev, [variable]: value }));
  };

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(finalPrompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [finalPrompt]);

  const handleImprovePrompt = async () => {
    if (!editedPrompt.content.trim()) return;
    
    setIsImproving(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: editedPrompt.content,
        config: {
          systemInstruction: "Tu es un expert en ingénierie de prompts. Améliore le prompt de l'utilisateur pour le rendre plus efficace, clair, structuré et détaillé pour un LLM. IMPORTANT : Conserve impérativement toutes les variables existantes au format {{variable}}. Ne change pas le sens profond, mais enrichis le contexte.",
        },
      });

      const improvedText = response.text;
      if (improvedText) {
        setEditedPrompt(prev => ({ ...prev, content: improvedText }));
      }
    } catch (error) {
      console.error("Erreur lors de l'amélioration du prompt:", error);
    } finally {
      setIsImproving(false);
    }
  };

  const handleSaveAction = () => {
    onSave(editedPrompt);
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }
    setIsSaved(true);
    saveTimeoutRef.current = window.setTimeout(() => {
      setIsSaved(false);
      saveTimeoutRef.current = null;
    }, 3000);
  };

  const confirmDelete = () => {
    onDelete(prompt.id);
  };

  const handleDuplicate = () => {
    const duplicated: Prompt = {
      ...editedPrompt,
      id: '',
      title: `Copie de ${editedPrompt.title}`,
      isFavorite: false
    };
    onSave(duplicated);
  };

  const toggleFav = () => {
    const newState = !editedPrompt.isFavorite;
    setEditedPrompt({...editedPrompt, isFavorite: newState});
    if (prompt.id) {
      onToggleFavorite(prompt.id);
    }
  };

  const addTag = (tag: string) => {
    const cleanTag = tag.trim().toLowerCase();
    if (cleanTag && !editedPrompt.tags.includes(cleanTag)) {
      setEditedPrompt(prev => ({ ...prev, tags: [...prev.tags, cleanTag] }));
    }
    setTagInput('');
    setShowSuggestions(false);
    setActiveSuggestionIndex(0);
  };

  const removeTag = (tagToRemove: string) => {
    setEditedPrompt(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tagToRemove)
    }));
  };

  const filteredSuggestions = useMemo(() => {
    const term = tagInput.trim().toLowerCase();
    if (!term) return [];
    return allTags.filter(tag => 
      tag.toLowerCase().includes(term) && !editedPrompt.tags.includes(tag)
    ).slice(0, 5);
  }, [allTags, tagInput, editedPrompt.tags]);

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions && filteredSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestionIndex(prev => (prev + 1) % filteredSuggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestionIndex(prev => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        addTag(filteredSuggestions[activeSuggestionIndex]);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    } else {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addTag(tagInput);
      }
    }
    
    if (e.key === 'Backspace' && !tagInput && editedPrompt.tags.length > 0) {
      removeTag(editedPrompt.tags[editedPrompt.tags.length - 1]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col h-full p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
      <header className="flex items-center mb-6">
        <button onClick={onBack} className="lg:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 mr-4 transition-colors">
          <ChevronLeftIcon className="w-6 h-6 text-slate-400 dark:text-gray-300"/>
        </button>
        <div className="flex-1 flex items-center gap-4">
          <input 
              type="text" 
              value={editedPrompt.title}
              onChange={(e) => setEditedPrompt({...editedPrompt, title: e.target.value})}
              className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white bg-transparent focus:outline-none w-full border-b border-transparent focus:border-indigo-500 transition-colors py-1"
              placeholder="Titre du prompt"
          />
          <button 
            onClick={toggleFav}
            className={`p-2 rounded-xl transition-all duration-200 ${
              editedPrompt.isFavorite 
              ? 'bg-red-500/10 text-red-500' 
              : 'bg-slate-100 dark:bg-gray-800 text-slate-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-slate-200 dark:hover:bg-gray-700'
            }`}
            title={editedPrompt.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <HeartIcon className="w-6 h-6" filled={editedPrompt.isFavorite} />
          </button>
        </div>
      </header>
      
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 overflow-y-auto pr-2 custom-scrollbar">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">Catégorie</label>
              <select 
                value={editedPrompt.category}
                onChange={(e) => setEditedPrompt({...editedPrompt, category: e.target.value})}
                className="w-full bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm appearance-none cursor-pointer shadow-sm"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">Tags</label>
              <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl min-h-[46px] focus-within:ring-2 focus-within:ring-indigo-500 transition-all shadow-sm">
                {editedPrompt.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-medium px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-500/30">
                    {tag}
                    <button 
                      onClick={() => removeTag(tag)}
                      className="hover:text-indigo-800 dark:hover:text-white transition-colors"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input 
                  type="text"
                  value={tagInput}
                  onChange={(e) => {
                    setTagInput(e.target.value);
                    setShowSuggestions(true);
                    setActiveSuggestionIndex(0);
                  }}
                  onKeyDown={handleTagKeyDown}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder={editedPrompt.tags.length === 0 ? "Ajouter des tags..." : ""}
                  className="flex-1 bg-transparent text-slate-700 dark:text-gray-200 focus:outline-none text-sm min-w-[80px]"
                />
              </div>
              
              {showSuggestions && filteredSuggestions.length > 0 && (
                <div 
                  ref={suggestionsRef}
                  className="absolute z-50 mt-1 w-full bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-top-2 duration-200"
                >
                  <div className="py-1">
                    <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider border-b border-slate-100 dark:border-gray-700 mb-1">
                      Tags existants
                    </div>
                    {filteredSuggestions.map((tag, index) => (
                      <button
                        key={tag}
                        onClick={() => addTag(tag)}
                        onMouseEnter={() => setActiveSuggestionIndex(index)}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between ${
                          index === activeSuggestionIndex 
                          ? 'bg-indigo-500 text-white' 
                          : 'text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <CheckIcon className={`w-3.5 h-3.5 ${index === activeSuggestionIndex ? 'opacity-100' : 'opacity-0'}`} />
                          {tag}
                        </span>
                        <span className={`text-[10px] uppercase font-bold ${index === activeSuggestionIndex ? 'text-indigo-100' : 'text-slate-300 dark:text-gray-500'}`}>
                          Suggéré
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider">Contenu du Prompt</label>
                <button
                  onClick={handleImprovePrompt}
                  disabled={isImproving || !editedPrompt.content.trim()}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                    isImproving 
                    ? 'bg-indigo-500/20 text-indigo-400 animate-pulse cursor-wait' 
                    : 'bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-200 dark:border-indigo-500/30 shadow-sm'
                  }`}
                >
                  <SparklesIcon className={`w-3.5 h-3.5 ${isImproving ? 'animate-spin' : ''}`} />
                  {isImproving ? 'Amélioration...' : 'Améliorer avec l\'IA'}
                </button>
              </div>
              <textarea
                value={editedPrompt.content}
                onChange={(e) => setEditedPrompt({...editedPrompt, content: e.target.value})}
                placeholder="Saisissez votre prompt avec des {{variables}}..."
                className="w-full h-48 lg:h-64 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm resize-none transition-all shadow-sm"
              />
          </div>

          {variables.length > 0 && (
            <div className="bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700 rounded-xl p-5 backdrop-blur-sm shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200 dark:border-gray-700 pb-2">Variables détectées</h3>
              <div className="space-y-4">
                {variables.map(variable => (
                  <div key={variable}>
                    <label className="block text-xs font-medium text-slate-500 dark:text-gray-400 mb-1.5">{variable}</label>
                    <input
                      type="text"
                      onChange={(e) => handleVariableChange(variable, e.target.value)}
                      placeholder={`Valeur pour ${variable}...`}
                      className="w-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col h-full">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-2">Aperçu en temps réel</h3>
            <div className="flex-1 bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl p-5 relative min-h-[300px] shadow-inner group transition-colors duration-300">
                <div className="h-full overflow-y-auto pr-2 custom-scrollbar text-slate-700 dark:text-gray-300">
                  <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{finalPrompt}</p>
                </div>
                <button 
                    onClick={handleCopy}
                    className={`absolute top-4 right-4 p-2.5 rounded-xl transition-all duration-300 shadow-xl ${
                      isCopied 
                      ? 'bg-green-600 text-white' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 scale-90 group-hover:scale-100 opacity-0 group-hover:opacity-100'
                    }`}
                    title="Copier le prompt final"
                >
                    {isCopied ? <CheckIcon className="w-5 h-5"/> : <CopyIcon className="w-5 h-5"/>}
                </button>
            </div>
        </div>
      </div>
      
      <footer className="mt-8 pt-6 border-t border-slate-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setShowDeleteModal(true)}
            className={`flex items-center gap-2 font-semibold py-2 px-4 rounded-xl transition-all duration-200 ${!prompt.id ? 'text-slate-300 dark:text-gray-600 cursor-not-allowed' : 'text-slate-400 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'}`}
            disabled={!prompt.id}
          >
            <TrashIcon className="w-5 h-5" />
            Supprimer
          </button>
          <button 
            onClick={handleDuplicate}
            className={`flex items-center gap-2 font-semibold py-2 px-4 rounded-xl transition-all duration-200 ${!prompt.id ? 'text-slate-300 dark:text-gray-600 cursor-not-allowed' : 'text-slate-400 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10'}`}
            disabled={!prompt.id}
          >
            <DuplicateIcon className="w-5 h-5" />
            Dupliquer
          </button>
          <button 
            onClick={handleCopy}
            className={`flex items-center gap-2 font-semibold py-2 px-4 rounded-xl transition-all duration-200 ${
              isCopied ? 'text-green-600 dark:text-green-500 bg-green-50 dark:bg-green-500/10' : 'text-slate-400 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10'
            }`}
          >
            {isCopied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
            {isCopied ? 'Prompt copié !' : 'Copier le prompt'}
          </button>
        </div>
        <button 
          onClick={handleSaveAction} 
          className={`w-full sm:w-auto font-bold py-3 px-10 rounded-xl transition-all duration-300 shadow-lg active:scale-95 flex items-center justify-center gap-2 ${
            isSaved 
            ? 'bg-green-600 text-white shadow-green-600/20' 
            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
          }`}
        >
          {isSaved && <CheckIcon className="w-5 h-5" />}
          {isSaved 
            ? 'Enregistré !' 
            : (prompt.id ? 'Enregistrer les modifications' : 'Enregistrer')
          }
        </button>
      </footer>

      <Modal 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        title="Supprimer définitivement ?"
        message={`Attention : Cette action est irréversible. Êtes-vous certain de vouloir supprimer définitivement le prompt intitulé "${editedPrompt.title}" ?`}
        confirmLabel="Supprimer définitivement"
        variant="danger"
      />
    </div>
  );
};

export default PromptEditor;
