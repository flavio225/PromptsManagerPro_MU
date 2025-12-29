
import React, { useState, useMemo, useRef } from 'react';
import Sidebar from './Sidebar';
import PromptList from './PromptList';
import PromptEditor from './PromptEditor';
import Toast from './Toast';
import SettingsModal from './SettingsModal';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Prompt, Category } from '../types';
import { INITIAL_PROMPTS, CATEGORIES } from '../data/initialData';
import { PlusIcon } from './icons/PlusIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { UploadIcon } from './icons/UploadIcon';
import { User } from '../App';

interface PromptManagerProps {
  currentUser: User;
  onLogout: () => void;
  isDarkMode: boolean;
  setIsDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const PromptManager: React.FC<PromptManagerProps> = ({ currentUser, onLogout, isDarkMode, setIsDarkMode }) => {
  const userPrefix = currentUser.email;
  const [prompts, setPrompts] = useLocalStorage<Prompt[]>(`prompts_${userPrefix}`, INITIAL_PROMPTS);
  const [categories, setCategories] = useLocalStorage<Category[]>(`categories_${userPrefix}`, CATEGORIES);
  const [openaiKey, setOpenaiKey] = useLocalStorage<string>(`openai_api_key_${userPrefix}`, '');
  
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setIsToastVisible(true);
  };

  const handleOpenSettings = () => {
    setIsSettingsOpen(true);
  };

  const tagStats = useMemo(() => {
    const stats: Record<string, number> = {};
    prompts.forEach(p => {
      p.tags.forEach(tag => {
        stats[tag] = (stats[tag] || 0) + 1;
      });
    });
    return stats;
  }, [prompts]);

  const allTags = useMemo(() => Object.keys(tagStats).sort(), [tagStats]);

  const filteredPrompts = useMemo(() => {
    let result = prompts;
    const term = searchTerm.toLowerCase().trim();
    
    if (term) {
      result = result.filter(p => 
        p.title.toLowerCase().includes(term) || 
        p.content.toLowerCase().includes(term) ||
        p.tags.some(tag => tag.toLowerCase().includes(term))
      );
    } else if (selectedTag) {
      result = result.filter(p => p.tags.includes(selectedTag));
    } else if (selectedCategory !== 'Tous') {
      if (selectedCategory === 'Favoris') {
        result = result.filter(p => p.isFavorite);
      } else {
        result = result.filter(p => p.category === selectedCategory);
      }
    }

    return result;
  }, [prompts, selectedCategory, selectedTag, searchTerm]);
  
  const handleSavePrompt = (updatedPrompt: Prompt) => {
    if (updatedPrompt.id) {
        setPrompts(prompts.map(p => p.id === updatedPrompt.id ? updatedPrompt : p));
        showToast('Prompt mis à jour avec succès !');
        setSelectedPrompt(updatedPrompt);
    } else {
        const newId = Date.now().toString();
        const newPrompt = { ...updatedPrompt, id: newId, isFavorite: false };
        setPrompts([...prompts, newPrompt]);
        showToast('Nouveau prompt créé avec succès !');
        setSelectedPrompt(newPrompt);
    }
  };

  const handleDeletePrompt = (promptId: string) => {
    setPrompts(prompts.filter(p => p.id !== promptId));
    setSelectedPrompt(null);
    showToast('Prompt supprimé.');
  };

  const handleToggleFavorite = (promptId: string) => {
    setPrompts(prompts.map(p => p.id === promptId ? { ...p, isFavorite: !p.isFavorite } : p));
  };

  const handleNewPrompt = () => {
    setSelectedPrompt({
        id: '',
        title: 'Nouveau Prompt Sans Titre',
        content: 'Votre prompt avec une {{variable}} va ici.',
        category: (selectedCategory === 'Tous' || selectedCategory === 'Favoris') ? 'Général' : selectedCategory,
        tags: selectedTag ? [selectedTag] : [],
        isFavorite: false,
    });
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(prompts, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `prompts-backup-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    showToast('Bibliothèque exportée !');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedPrompts = JSON.parse(content) as Prompt[];
        if (!Array.isArray(importedPrompts)) throw new Error('Format invalide');
        const sanitizedPrompts = importedPrompts.map(p => ({
          ...p,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        }));
        setPrompts(prev => [...prev, ...sanitizedPrompts]);
        showToast(`${sanitizedPrompts.length} prompts importés !`);
      } catch (err) {
        alert("Erreur lors de l'importation.");
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleUpdateTagGlobal = (oldTag: string, newTag: string) => {
    const cleanedNewTag = newTag.trim().toLowerCase();
    if (!cleanedNewTag || cleanedNewTag === oldTag) return;
    
    setPrompts(prompts.map(p => ({
      ...p,
      tags: p.tags.map(t => t === oldTag ? cleanedNewTag : t)
    })));

    if (selectedTag === oldTag) setSelectedTag(cleanedNewTag);
    showToast(`Tag "${oldTag}" renommé en "${cleanedNewTag}"`);
  };

  const handleDeleteTagGlobal = (tagToDelete: string) => {
    setPrompts(prompts.map(p => ({
      ...p,
      tags: p.tags.filter(t => t !== tagToDelete)
    })));
    if (selectedTag === tagToDelete) setSelectedTag(null);
    showToast(`Tag "${tagToDelete}" supprimé globalement.`);
  };

  const handleAddCategory = (name: string) => {
    const newCat: Category = { id: Date.now().toString(), name };
    setCategories([...categories, newCat]);
    showToast(`Catégorie "${name}" ajoutée.`);
  };

  const handleUpdateCategory = (id: string, newName: string) => {
    const oldName = categories.find(c => c.id === id)?.name;
    setCategories(categories.map(c => c.id === id ? { ...c, name: newName } : c));
    if (oldName) {
      setPrompts(prompts.map(p => p.category === oldName ? { ...p, category: newName } : p));
      if (selectedCategory === oldName) setSelectedCategory(newName);
    }
    showToast('Catégorie mise à jour.');
  };

  const handleDeleteCategory = (id: string) => {
    const catToDelete = categories.find(c => c.id === id);
    if (!catToDelete) return;
    setCategories(categories.filter(c => c.id !== id));
    setPrompts(prompts.map(p => p.category === catToDelete.name ? { ...p, category: 'Général' } : p));
    if (selectedCategory === catToDelete.name) setSelectedCategory('Tous');
    showToast('Catégorie supprimée.');
  };

  const favoriteCount = prompts.filter(p => p.isFavorite).length;

  const getHeaderTitle = () => {
    if (searchTerm.trim()) return `Résultats pour "${searchTerm}"`;
    if (selectedTag) return `Tag: ${selectedTag}`;
    if (selectedCategory === 'Tous') return 'Liste des Prompts';
    if (selectedCategory === 'Favoris') return 'Mes Favoris';
    return `Prompts de ${selectedCategory}`;
  };

  return (
    <div className="flex h-screen font-sans text-slate-900 dark:text-gray-100 bg-slate-50 dark:bg-gray-900 overflow-hidden relative transition-colors duration-300">
      <Toast 
        isVisible={isToastVisible} 
        message={toastMessage} 
        onClose={() => setIsToastVisible(false)} 
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        openaiKey={openaiKey}
        onSaveOpenaiKey={setOpenaiKey}
      />
      
      <Sidebar 
        categories={categories}
        tags={allTags}
        tagStats={tagStats}
        selectedCategory={selectedCategory}
        selectedTag={selectedTag}
        onSelectCategory={(cat) => { setSelectedCategory(cat); setSelectedTag(null); setSearchTerm(''); }}
        onSelectTag={(tag) => { setSelectedTag(tag); setSelectedCategory('Tous'); setSearchTerm(''); }}
        onNewPrompt={handleNewPrompt}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onUpdateTag={handleUpdateTagGlobal}
        onDeleteTag={handleDeleteTagGlobal}
        onOpenSettings={handleOpenSettings}
        favoriteCount={favoriteCount}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        onLogout={onLogout}
      />

      <main className="flex-1 flex overflow-hidden">
        {/* List Panel */}
        <div className={`flex-1 lg:flex-none lg:w-[400px] xl:w-[450px] flex flex-col border-r border-slate-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 transition-all duration-300 ${selectedPrompt ? 'hidden lg:flex' : 'flex'}`}>
            <div className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="mb-6 flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">
                        {getHeaderTitle()}
                    </h1>
                    <div className="flex items-center gap-2">
                       <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
                       <button onClick={handleImportClick} className="flex-1 flex items-center justify-center gap-2 bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 font-semibold py-1.5 px-3 rounded-lg transition-colors border border-slate-200 dark:border-gray-700 text-xs">
                          <UploadIcon className="w-3.5 h-3.5" />
                          Importer
                       </button>
                       <button onClick={handleExportData} className="flex-1 flex items-center justify-center gap-2 bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 font-semibold py-1.5 px-3 rounded-lg transition-colors border border-slate-200 dark:border-gray-700 text-xs">
                          <DownloadIcon className="w-3.5 h-3.5" />
                          Exporter
                       </button>
                    </div>
                </header>
                <PromptList 
                    prompts={filteredPrompts}
                    onSelectPrompt={setSelectedPrompt}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    onToggleFavorite={handleToggleFavorite}
                    activePromptId={selectedPrompt?.id || null}
                />
            </div>
        </div>

        {/* Editor Panel */}
        <div className={`flex-1 bg-white dark:bg-gray-900 overflow-y-auto custom-scrollbar transition-all duration-300 ${selectedPrompt ? 'flex flex-col' : 'hidden lg:flex items-center justify-center text-slate-400 dark:text-gray-600'}`}>
            {selectedPrompt ? (
              <PromptEditor 
                key={selectedPrompt.id}
                prompt={selectedPrompt}
                categories={categories}
                allTags={allTags}
                onSave={handleSavePrompt}
                onDelete={handleDeletePrompt}
                onBack={() => setSelectedPrompt(null)}
                onToggleFavorite={handleToggleFavorite}
              />
            ) : (
              <div className="text-center p-8">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-gray-800/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <PlusIcon className="w-10 h-10 text-slate-300 dark:text-gray-700" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-400 dark:text-gray-400 mb-2">Sélectionnez un prompt</h2>
                  <p className="text-slate-500 dark:text-gray-500 max-w-xs mx-auto mb-8">Choisissez un prompt dans la liste ou créez-en un nouveau pour commencer l'édition.</p>
                  <button 
                    onClick={handleNewPrompt}
                    className="inline-flex items-center gap-2 bg-indigo-600/10 dark:bg-indigo-600/20 hover:bg-indigo-600/20 dark:hover:bg-indigo-600/30 text-indigo-600 dark:text-indigo-400 font-bold py-3 px-8 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 transition-all active:scale-95"
                  >
                    <PlusIcon className="w-5 h-5" />
                    Créer un nouveau prompt
                  </button>
              </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default PromptManager;
