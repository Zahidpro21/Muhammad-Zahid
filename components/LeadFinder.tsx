import React, { useState } from 'react';
import { Search, MapPin, Briefcase, Users, Layers, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { SearchParams, LeadSource, LeadFilter } from '../types';
import { DEFAULT_SEARCH, SKILL_LIBRARY, PLATFORMS, DEFAULT_FILTERS } from '../constants';

interface LeadFinderProps {
  onFind: (params: SearchParams) => void;
  isLoading: boolean;
}

export const LeadFinder: React.FC<LeadFinderProps> = ({ onFind, isLoading }) => {
  const [niche, setNiche] = useState(DEFAULT_SEARCH.niche);
  const [location, setLocation] = useState(DEFAULT_SEARCH.location);
  const [offer, setOffer] = useState(DEFAULT_SEARCH.offer);
  const [count, setCount] = useState(10); // Default to a safer number
  const [selectedPlatforms, setSelectedPlatforms] = useState<LeadSource[]>([PLATFORMS[0]]);
  const [filters, setFilters] = useState<LeadFilter>(DEFAULT_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (niche && location) {
      onFind({ 
        niche, 
        location, 
        offer, 
        count, 
        platforms: selectedPlatforms,
        filters
      });
    }
  };

  const togglePlatform = (platform: LeadSource) => {
    if (selectedPlatforms.includes(platform)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(prev => prev.filter(p => p !== platform));
      }
    } else {
      setSelectedPlatforms(prev => [...prev, platform]);
    }
  };

  const updateFilter = (key: keyof LeadFilter, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        {/* Row 1: Niche & Location */}
        <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Target Niche / Keyword
                </label>
                <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                    placeholder="e.g. Real Estate, Coffee Shop"
                    required
                    />
                </div>
            </div>

            <div className="flex-1 w-full">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Target Location
                </label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                    placeholder="e.g. New York, London, Remote"
                    required
                    />
                </div>
            </div>
        </div>

        {/* Row 2: Service Offer & Count */}
        <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-[2] w-full">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Service You Offer (Category)
                </label>
                <div className="relative">
                    <Layers className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <select
                        value={offer}
                        onChange={(e) => setOffer(e.target.value)}
                        className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none appearance-none cursor-pointer text-gray-700"
                    >
                        <option value="Any">Any / General Audit</option>
                        {SKILL_LIBRARY.map((skill, idx) => (
                            <option key={idx} value={skill}>{skill}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex-1 w-full md:w-auto">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Leads Limit (Max 30)
                </label>
                <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="number"
                        min="1"
                        max="30"
                        value={count}
                        onChange={(e) => setCount(Math.min(30, Math.max(1, Number(e.target.value))))}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                    />
                </div>
            </div>
        </div>

        {/* Platform Selection */}
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Scraping Sources (Platforms)
            </label>
            <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((platform) => (
                    <button
                        key={platform}
                        type="button"
                        onClick={() => togglePlatform(platform)}
                        className={`
                            px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                            ${selectedPlatforms.includes(platform) 
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}
                        `}
                    >
                        {platform}
                    </button>
                ))}
            </div>
        </div>

        {/* Advanced Filters Toggle */}
        <div>
            <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
                <Filter size={16} />
                Advanced Filters
                {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showAdvanced && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                    
                    {/* Boolean Filters */}
                    <div className="space-y-2">
                        <h4 className="text-xs font-bold text-gray-400 uppercase">Requirements</h4>
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input type="checkbox" checked={filters.mustHaveEmail} onChange={(e) => updateFilter('mustHaveEmail', e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
                            Must have Email
                        </label>
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input type="checkbox" checked={filters.mustHaveWebsite} onChange={(e) => updateFilter('mustHaveWebsite', e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
                            Must have Website
                        </label>
                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input type="checkbox" checked={filters.mustHavePhone} onChange={(e) => updateFilter('mustHavePhone', e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
                            Must have Phone
                        </label>
                    </div>

                    {/* Numeric Filters */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-400 uppercase">Metrics</h4>
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Min Rating (0-5)</label>
                            <input 
                                type="number" 
                                min="0" max="5" step="0.5"
                                value={filters.minRating}
                                onChange={(e) => updateFilter('minRating', Number(e.target.value))}
                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Min Reviews</label>
                            <input 
                                type="number" 
                                min="0"
                                value={filters.minReviews}
                                onChange={(e) => updateFilter('minReviews', Number(e.target.value))}
                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                            />
                        </div>
                    </div>

                    {/* AI Qualifier */}
                    <div className="space-y-2">
                        <h4 className="text-xs font-bold text-gray-400 uppercase">AI Intelligence</h4>
                        <div className="bg-indigo-50 p-3 rounded border border-indigo-100">
                            <label className="flex items-start gap-2 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={filters.useAIQualifier} 
                                    onChange={(e) => updateFilter('useAIQualifier', e.target.checked)} 
                                    className="mt-1 rounded text-indigo-600 focus:ring-indigo-500" 
                                />
                                <div>
                                    <span className="block text-sm font-semibold text-indigo-900">AI Auto-Qualify</span>
                                    <span className="block text-xs text-indigo-700 mt-1">
                                        Let AI read descriptions and disqualify bad leads automatically.
                                    </span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Submit */}
        <div className="pt-2">
            <button
            type="submit"
            disabled={isLoading}
            className="w-full px-8 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
            {isLoading ? (
                <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Hunting Across {selectedPlatforms.length} Platforms...
                </>
            ) : (
                <>
                <Search size={20} />
                Find Leads
                </>
            )}
            </button>
        </div>
      </form>
    </div>
  );
};
