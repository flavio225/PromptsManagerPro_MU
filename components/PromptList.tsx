
import React from 'react';
import { Prompt } from '../types';
import { SearchIcon } from './icons/SearchIcon';
import { HeartIcon } from './icons/HeartIcon';
import { XIcon } from './icons/XIcon';

interface PromptListProps {
  prompts: Prompt[];
  onSelectPrompt: (prompt: Prompt) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onToggleFavorite: (id: string) => void;
  activePromptId: string | null;
}

const PromptList: React.FC<PromptListProps> = ({ prompts, onSelectPrompt, searchTerm, setSearchTerm, onToggleFavorite, activePromptId }) => {
  return (
    <div className="pt-16 md:pt-0">
      <div className="relative mb-6 group">
        <input 
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white rounded-xl py-2.5 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm shadow-sm"
        />
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-gray-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" />
        
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700 rounded-full transition-all"
            title="Réinitialiser la recherche"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {prompts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
            {prompts.map(prompt => {
                const isActive = activePromptId === prompt.id;
                return (
                    <div 
                        key={prompt.id} 
                        onClick={() => onSelectPrompt(prompt)}
                        className={`group relative bg-white dark:bg-gray-800 rounded-xl p-4 cursor-pointer border transition-all duration-300 flex flex-col justify-between h-full ${
                          isActive 
                          ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.1)] dark:shadow-[0_0_20px_rgba(79,70,229,0.15)] bg-slate-50 dark:bg-gray-800/80' 
                          : 'border-slate-100 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-gray-600 hover:shadow-md'
                        }`}
                    >
                        {/* Selected Indicator Bar */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full" />
                        )}

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(prompt.id);
                          }}
                          className={`absolute top-3 right-3 p-1.5 rounded-full transition-all duration-200 z-10 ${
                            prompt.isFavorite 
                            ? 'text-red-500 bg-red-500/10 opacity-100' 
                            : 'text-slate-300 dark:text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <HeartIcon className="w-3.5 h-3.5" filled={prompt.isFavorite} />
                        </button>

                        <div>
                            <h3 className={`font-bold text-sm mb-1 truncate pr-8 ${isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-800 dark:text-white'}`}>
                              {prompt.title}
                            </h3>
                            <p className="text-slate-500 dark:text-gray-400 text-xs line-clamp-2 leading-relaxed">{prompt.content}</p>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {prompt.tags.map(tag => (
                                <span key={tag} className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
                                  isActive 
                                  ? 'bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30' 
                                  : 'bg-slate-100 dark:bg-gray-700/50 text-slate-400 dark:text-gray-500 border-transparent'
                                }`}>
                                  {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
      ) : (
          <div className="text-center py-12 bg-white dark:bg-gray-800/20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-gray-800">
              <SearchIcon className="w-10 h-10 text-slate-200 dark:text-gray-700 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-400 dark:text-gray-400">Aucun Prompt</h3>
              <p className="text-[10px] text-slate-500 dark:text-gray-500 mt-1 max-w-[150px] mx-auto mb-4">Essayez d'autres filtres.</p>
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="bg-slate-50 dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-gray-700 text-indigo-600 dark:text-indigo-400 font-bold py-1.5 px-4 rounded-lg border border-slate-200 dark:border-gray-700 transition-all text-xs"
                >
                  Réinitialiser
                </button>
              )}
          </div>
      )}
    </div>
  );
};

export default PromptList;