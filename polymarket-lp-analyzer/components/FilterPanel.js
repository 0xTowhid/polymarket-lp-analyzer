'use client';

import { useState } from 'react';

/**
 * FilterPanel Component
 * Provides UI controls for filtering markets by category and time until resolution
 */
export default function FilterPanel({ filters, onChange, onApply }) {
  const [localFilters, setLocalFilters] = useState(filters);
  
  // Available categories based on Polymarket's common tags
  const categories = [
    { id: 'politics', label: 'Politics' },
    { id: 'crypto', label: 'Crypto' },
    { id: 'sports', label: 'Sports' },
    { id: 'pop-culture', label: 'Pop Culture' },
    { id: 'business', label: 'Business' },
    { id: 'science', label: 'Science' }
  ];
  
  const handleCategoryToggle = (categoryId) => {
    const currentCategories = localFilters.categories || [];
    const updated = currentCategories.includes(categoryId)
      ? currentCategories.filter(c => c !== categoryId)
      : [...currentCategories, categoryId];
    
    const newFilters = { ...localFilters, categories: updated };
    setLocalFilters(newFilters);
    onChange(newFilters);
  };
  
  const handleTimeChange = (field, value) => {
    const newFilters = { ...localFilters, [field]: value };
    setLocalFilters(newFilters);
    onChange(newFilters);
  };
  
  const handleReset = () => {
    const resetFilters = {
      categories: [],
      minHoursLeft: 0,
      maxHoursLeft: 2160, // 90 days
      sortBy: 'lpScore'
    };
    setLocalFilters(resetFilters);
    onChange(resetFilters);
  };
  
  return (
    <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[var(--terminal-accent)] font-mono uppercase tracking-wider">
          Filters
        </h3>
        <button
          onClick={handleReset}
          className="text-sm text-[var(--terminal-text-dim)] hover:text-[var(--terminal-accent)] transition-colors font-mono"
        >
          Reset All
        </button>
      </div>
      
      {/* Category Filters */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-[var(--terminal-text-dim)] uppercase tracking-wide font-mono">
          Categories
        </label>
        <div className="grid grid-cols-2 gap-3">
          {categories.map(category => {
            const isSelected = (localFilters.categories || []).includes(category.id);
            return (
              <label
                key={category.id}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                  ${isSelected 
                    ? 'bg-[var(--terminal-accent)]/10 border-[var(--terminal-accent)] text-[var(--terminal-accent)]' 
                    : 'bg-[var(--terminal-bg)] border-[var(--terminal-border)] text-[var(--terminal-text-dim)] hover:border-[var(--terminal-accent)]/50'
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleCategoryToggle(category.id)}
                  className="cursor-pointer"
                />
                <span className="text-sm font-medium font-mono">{category.label}</span>
              </label>
            );
          })}
        </div>
      </div>
      
      {/* Time Filter */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-[var(--terminal-text-dim)] uppercase tracking-wide font-mono">
          Time Until Resolution
        </label>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--terminal-text-dim)] font-mono">
              {localFilters.minHoursLeft || 0}h
            </span>
            <span className="text-[var(--terminal-accent)] font-mono font-semibold">
              {Math.floor((localFilters.maxHoursLeft || 2160) / 24)}d
            </span>
          </div>
          
          <input
            type="range"
            min="0"
            max="2160"
            step="24"
            value={localFilters.maxHoursLeft || 2160}
            onChange={(e) => handleTimeChange('maxHoursLeft', parseInt(e.target.value))}
            className="w-full"
          />
          
          <div className="flex items-center justify-between text-xs text-[var(--terminal-text-dim)] font-mono">
            <span>Now</span>
            <span>90 days</span>
          </div>
        </div>
      </div>
      
      {/* Sort By */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-[var(--terminal-text-dim)] uppercase tracking-wide font-mono">
          Sort By
        </label>
        <select
          value={localFilters.sortBy || 'lpScore'}
          onChange={(e) => handleTimeChange('sortBy', e.target.value)}
          className="w-full bg-[var(--terminal-bg)] border-[var(--terminal-border)] text-[var(--terminal-text)] font-mono"
        >
          <option value="lpScore">LP Score (Best Returns)</option>
          <option value="volume">24h Volume</option>
          <option value="liquidity">Total Liquidity</option>
        </select>
      </div>
      
      {/* Apply Button */}
      {onApply && (
        <button
          onClick={onApply}
          className="btn-primary w-full"
        >
          Apply Filters
        </button>
      )}
    </div>
  );
}
