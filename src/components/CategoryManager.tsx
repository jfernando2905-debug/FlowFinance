import React, { useState } from 'react';
import { X, Plus, Trash2, Tag, Check, Edit2 } from 'lucide-react';
import { Category, TransactionType } from '../types';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSaveCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const PRESET_COLORS = [
  '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#ef4444',
  '#06b6d4', '#10b981', '#64748b', '#84cc16', '#a855f7'
];

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  isOpen,
  onClose,
  categories,
  onSaveCategory,
  onDeleteCategory,
}) => {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType | 'both'>('expense');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  if (!isOpen) return null;

  const handleStartEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || PRESET_COLORS[0]);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setName('');
    setType('expense');
    setColor(PRESET_COLORS[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCategory) {
      const updatedCat: Category = {
        ...editingCategory,
        name: name.trim(),
        type,
        color,
      };
      onSaveCategory(updatedCat);
      handleCancelEdit();
    } else {
      const newCat: Category = {
        id: `cat_custom_${Date.now()}`,
        name: name.trim(),
        icon: 'Tag',
        color,
        type,
      };
      onSaveCategory(newCat);
      setName('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#121214] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Gerenciar Categorias
          </h3>
          <button
            onClick={() => {
              handleCancelEdit();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add or Edit Category Form */}
        <form onSubmit={handleSubmit} className="space-y-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-slate-200 block">
              {editingCategory ? `Editar Categoria: "${editingCategory.name}"` : 'Nova Categoria Personalizada'}
            </span>
            {editingCategory && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-[11px] font-semibold text-rose-500 hover:underline"
              >
                Cancelar Edição
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Nome da Categoria..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="expense">Despesa</option>
              <option value="income">Receita</option>
              <option value="both">Ambos</option>
            </select>
          </div>

          {/* Color palette picker */}
          <div className="flex items-center gap-2 pt-1 overflow-x-auto">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center transition-transform active:scale-90"
                style={{ backgroundColor: c }}
              >
                {color === c && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            {editingCategory ? (
              <>
                <Check className="w-4 h-4" />
                <span>Salvar Alterações</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Adicionar Categoria</span>
              </>
            )}
          </button>
        </form>

        {/* Existing Categories List */}
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
          <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Categorias Cadastradas ({categories.length})</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                  editingCategory?.id === cat.id
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="font-semibold text-slate-900 dark:text-slate-200 truncate">{cat.name}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleStartEdit(cat)}
                    title="Editar Categoria"
                    className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 p-1 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {cat.id.startsWith('cat_custom_') && (
                    <button
                      onClick={() => onDeleteCategory(cat.id)}
                      title="Excluir Categoria"
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
