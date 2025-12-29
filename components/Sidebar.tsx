
import React, { useState } from 'react';
import { Category } from '../types';
import { MenuIcon } from './icons/MenuIcon';
import { XIcon } from './icons/XIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { EditIcon } from './icons/EditIcon';
import { CheckIcon } from './icons/CheckIcon';
import { HeartIcon } from './icons/HeartIcon';
import { TagIcon } from './icons/TagIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { SettingsIcon } from './icons/SettingsIcon';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';
import { LogoutIcon } from './icons/LogoutIcon';
import Modal from './Modal';

interface SidebarProps {
  categories: Category[];
  tags: string[];
  tagStats: Record<string, number>;
  selectedCategory: string;
  selectedTag: string | null;
  onSelectCategory: (category: string) => void;
  onSelectTag: (tag: string) => void;
  onNewPrompt: () => void;
  onAddCategory: (name: string) => void;
  onUpdateCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateTag: (oldTag: string, newTag: string) => void;
  onDeleteTag: (tag: string) => void;
  onOpenSettings: () => void;
  favoriteCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  categories, 
  tags,
  tagStats,
  selectedCategory, 
  selectedTag,
  onSelectCategory, 
  onSelectTag,
  onNewPrompt,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateTag,
  onDeleteTag,
  onOpenSettings,
  favoriteCount,
  isDarkMode,
  onToggleTheme,
  onLogout
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true);
  const [isTagsExpanded, setIsTagsExpanded] = useState(true);

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [editTagName, setEditTagName] = useState('');

  const [deleteModalConfig, setDeleteModalConfig] = useState<{
    isOpen: boolean;
    type: 'category' | 'tag';
    id: string;
    name: string;
  }>({
    isOpen: false,
    type: 'tag',
    id: '',
    name: ''
  });

  const handleSelectCat = (category: string) => {
    onSelectCategory(category);
    setIsOpen(false);
  };

  const handleSelectTag = (tag: string) => {
    onSelectTag(tag);
    setIsOpen(false);
  };

  const submitNewCategory = () => {
    if (newCatName.trim()) {
      onAddCategory(newCatName.trim());
      setNewCatName('');
      setIsAddingCat(false);
      setIsCategoriesExpanded(true);
    }
  };

  const submitEditCat = () => {
    if (editingCatId && editCatName.trim()) {
      onUpdateCategory(editingCatId, editCatName.trim());
      setEditingCatId(null);
    }
  };

  const submitEditTag = () => {
    if (editingTag && editTagName.trim()) {
      onUpdateTag(editingTag, editTagName.trim());
      setEditingTag(null);
    }
  };

  const openDeleteModal = (e: React.MouseEvent, type: 'category' | 'tag', id: string, name: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteModalConfig({ isOpen: true, type, id, name });
  };

  const confirmDelete = () => {
    if (deleteModalConfig.type === 'category') {
      onDeleteCategory(deleteModalConfig.id);
    } else {
      onDeleteTag(deleteModalConfig.id);
    }
    setDeleteModalConfig({ ...deleteModalConfig, isOpen: false });
  };

  const NavContent = () => (
     <div className="flex flex-col h-full bg-white dark:bg-gray-800 border-r border-slate-200 dark:border-gray-700 transition-colors duration-300">
        <div className="p-4 border-b border-slate-100 dark:border-gray-700/50">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <span className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-xs text-white">PM</span>
                Prompts Manager
            </h2>
        </div>
        
        <nav className="flex-1 overflow-y-auto custom-scrollbar p-4 pr-1">
            <ul className="space-y-1 mb-8">
                <li>
                    <button 
                        onClick={() => handleSelectCat('Tous')}
                        className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 ${selectedCategory === 'Tous' && !selectedTag ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700/50 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        Tous les Prompts
                    </button>
                </li>
                <li>
                    <button 
                        onClick={() => handleSelectCat('Favoris')}
                        className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-all duration-200 ${selectedCategory === 'Favoris' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700/50 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                        <span className="flex items-center gap-2">
                          <HeartIcon className="w-4 h-4" filled={selectedCategory === 'Favoris'} />
                          Favoris
                        </span>
                        {favoriteCount > 0 && <span className="text-[10px] bg-black/10 dark:bg-black/30 px-2 py-0.5 rounded-full font-bold">{favoriteCount}</span>}
                    </button>
                </li>
            </ul>

            <div className="mb-6">
                <div 
                  className="flex items-center justify-between mb-2 px-2 group/header cursor-pointer select-none"
                  onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
                >
                  <div className="flex items-center gap-2">
                    <ChevronDownIcon className={`w-3.5 h-3.5 text-slate-400 dark:text-gray-500 transition-transform duration-200 ${isCategoriesExpanded ? '' : '-rotate-90'}`} />
                    <h3 className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em] group-hover/header:text-slate-600 dark:group-hover/header:text-gray-300 transition-colors">Catégories</h3>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsAddingCat(true); }} 
                    className="text-slate-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    title="Ajouter une catégorie"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
                <div className={`transition-all duration-200 overflow-hidden ${isCategoriesExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <ul className="space-y-0.5">
                      {isAddingCat && (
                        <li className="px-2 py-1 mb-1">
                          <div className="flex items-center gap-2 bg-slate-100 dark:bg-gray-700/50 p-1 rounded-lg">
                              <input 
                                autoFocus
                                className="bg-transparent text-slate-800 dark:text-white text-sm rounded px-2 py-1 w-full focus:outline-none"
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && submitNewCategory()}
                                onBlur={() => !newCatName && setIsAddingCat(false)}
                                placeholder="Nom..."
                              />
                              <button onClick={submitNewCategory} className="text-indigo-600 dark:text-indigo-400 p-1">
                                <CheckIcon className="w-4 h-4" />
                              </button>
                          </div>
                        </li>
                      )}
                      {categories.map(category => (
                          <li key={category.id} className="group relative">
                              {editingCatId === category.id ? (
                                <div className="px-2 py-1 flex items-center gap-2 bg-slate-100 dark:bg-gray-700/50 rounded-lg mx-1">
                                  <input 
                                    autoFocus
                                    className="bg-transparent text-slate-800 dark:text-white text-sm w-full focus:outline-none"
                                    value={editCatName}
                                    onChange={(e) => setEditCatName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && submitEditCat()}
                                    onBlur={submitEditCat}
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center px-1">
                                  <button 
                                      onClick={() => handleSelectCat(category.name)}
                                      className={`flex-1 text-left px-3 py-1.5 rounded-lg transition-all duration-200 truncate ${selectedCategory === category.name ? 'bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-medium' : 'text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700/30 hover:text-slate-800 dark:hover:text-gray-200'}`}
                                  >
                                      {category.name}
                                  </button>
                                  <div className="absolute right-3 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity bg-white dark:bg-gray-800 shadow-[-10px_0_10px_rgba(255,255,255,1)] dark:shadow-[-10px_0_10px_rgba(31,41,55,1)] pl-2">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setEditingCatId(category.id); setEditCatName(category.name); }} 
                                      className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-md transition-all"
                                      title="Modifier"
                                    >
                                      <EditIcon className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={(e) => openDeleteModal(e, 'category', category.id, category.name)} 
                                      className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-md transition-all"
                                      title="Supprimer"
                                    >
                                      <TrashIcon className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                          </li>
                      ))}
                  </ul>
                </div>
            </div>

            <div className="mb-6">
                <div 
                  className="flex items-center gap-2 mb-2 px-2 group/header cursor-pointer select-none"
                  onClick={() => setIsTagsExpanded(!isTagsExpanded)}
                >
                  <ChevronDownIcon className={`w-3.5 h-3.5 text-slate-400 dark:text-gray-500 transition-transform duration-200 ${isTagsExpanded ? '' : '-rotate-90'}`} />
                  <h3 className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em] group-hover/header:text-slate-600 dark:group-hover/header:text-gray-300 transition-colors">Tags</h3>
                </div>
                <div className={`transition-all duration-200 overflow-hidden ${isTagsExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <ul className="space-y-0.5">
                      {tags.length === 0 && <p className="text-[10px] text-slate-400 dark:text-gray-600 px-3 italic">Aucun tag utilisé</p>}
                      {tags.map(tag => (
                          <li key={tag} className="group relative">
                              {editingTag === tag ? (
                                <div className="px-2 py-1 flex items-center gap-2 bg-slate-100 dark:bg-gray-700/50 rounded-lg mx-1">
                                  <input 
                                    autoFocus
                                    className="bg-transparent text-slate-800 dark:text-white text-sm w-full focus:outline-none"
                                    value={editTagName}
                                    onChange={(e) => setEditTagName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && submitEditTag()}
                                    onBlur={submitEditTag}
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center px-1">
                                  <button 
                                      onClick={() => handleSelectTag(tag)}
                                      className={`flex-1 flex items-center justify-between text-left px-3 py-1.5 rounded-lg transition-all duration-200 truncate ${selectedTag === tag ? 'bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-medium' : 'text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700/30 hover:text-slate-800 dark:hover:text-gray-200'}`}
                                  >
                                      <span className="flex items-center gap-2 truncate">
                                          <TagIcon className="w-3 h-3 opacity-50" />
                                          <span className="truncate">{tag}</span>
                                      </span>
                                      <span className="text-[10px] opacity-40 group-hover:opacity-0 transition-opacity">{tagStats[tag] || 0}</span>
                                  </button>
                                  <div className="absolute right-3 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity bg-white dark:bg-gray-800 shadow-[-10px_0_10px_rgba(255,255,255,1)] dark:shadow-[-10px_0_10px_rgba(31,41,55,1)] pl-2">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setEditingTag(tag); setEditTagName(tag); }} 
                                      className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-md transition-all"
                                      title="Renommer"
                                    >
                                      <EditIcon className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={(e) => openDeleteModal(e, 'tag', tag, tag)} 
                                      className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-md transition-all"
                                      title="Supprimer"
                                    >
                                      <TrashIcon className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                          </li>
                      ))}
                  </ul>
                </div>
            </div>
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-gray-700/50 space-y-2 bg-slate-50 dark:bg-gray-800/80">
            <button 
                onClick={() => { onNewPrompt(); setIsOpen(false); }}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-95"
            >
                <PlusIcon className="w-5 h-5" />
                Nouveau Prompt
            </button>
            
            <div className="flex gap-1">
              <button 
                  onClick={() => { onOpenSettings(); setIsOpen(false); }}
                  className="flex-1 flex items-center justify-center gap-2 text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700/50 px-4 py-2 rounded-xl transition-all duration-200"
              >
                  <SettingsIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Paramètres</span>
              </button>
              <button 
                  onClick={onToggleTheme}
                  className="p-2 text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700/50 rounded-xl transition-all duration-200"
                  title={isDarkMode ? "Passer en mode clair" : "Passer en mode sombre"}
              >
                  {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              </button>
              <button 
                  onClick={onLogout}
                  className="p-2 text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700/50 rounded-xl transition-all duration-200"
                  title="Déconnexion"
              >
                 <LogoutIcon className="w-5 h-5" />
              </button>
            </div>
        </div>

        <Modal 
          isOpen={deleteModalConfig.isOpen}
          onClose={() => setDeleteModalConfig({ ...deleteModalConfig, isOpen: false })}
          onConfirm={confirmDelete}
          title={`Supprimer ${deleteModalConfig.type === 'category' ? 'la catégorie' : 'le tag'} ?`}
          message={`Êtes-vous certain de vouloir supprimer "${deleteModalConfig.name}" ? Cette action le retirera de tous les prompts associés et est définitive.`}
          confirmLabel="Supprimer"
          variant="danger"
        />
    </div>
  );

  return (
    <>
      <button className="md:hidden fixed top-4 left-4 z-30 p-2 bg-white dark:bg-gray-800 rounded-full text-slate-800 dark:text-white shadow-xl border border-slate-200 dark:border-gray-700" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
      </button>
      <div className={`md:hidden fixed inset-0 z-20 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
        <div className="w-64 h-full shadow-2xl">
            <NavContent />
        </div>
      </div>
      <aside className="hidden md:block w-64 flex-shrink-0">
         <NavContent />
      </aside>
    </>
  );
};

export default Sidebar;
