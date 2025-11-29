import React from 'react';
import { Lead } from '../types';
import { ChevronRight, Globe, MapPin, Mail, Phone, Store, Star, ThumbsUp } from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
  onSelect: (lead: Lead) => void;
  selected: boolean;
}

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onSelect, selected }) => {
  const getHealthColor = (label: string) => {
    switch (label) {
        case 'High': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        default: return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const hasEmail = lead.email && lead.email !== 'Not Found';
  const hasPhone = lead.phone && lead.phone !== 'Not Found';

  return (
    <div 
      onClick={() => onSelect(lead)}
      className={`
        p-4 border rounded-lg cursor-pointer transition-all duration-200 
        hover:shadow-md hover:border-indigo-400 group relative
        ${selected ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 bg-white'}
        ${lead.status === 'disqualified' ? 'opacity-60 bg-gray-50' : ''}
      `}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
             <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                {lead.name}
             </h3>
             {/* Platform Badge */}
             <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded border border-gray-200">
                {lead.source}
             </span>
          </div>

          <div className="flex flex-col gap-1 mt-1 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {lead.location}
            </span>
            <div className="flex flex-wrap items-center gap-3">
                {lead.website !== 'Not Found' && (
                <a 
                    href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1 hover:text-indigo-500 hover:underline z-10"
                    onClick={(e) => e.stopPropagation()}
                >
                    <Globe size={12} /> Website
                </a>
                )}
                
                {hasEmail ? (
                    <span className="flex items-center gap-1 text-green-600 font-medium">
                        <Mail size={12} /> {lead.email}
                    </span>
                ) : (
                    <span className="flex items-center gap-1 text-gray-400">
                        <Mail size={12} /> No Email
                    </span>
                )}

                {hasPhone && (
                     <span className="flex items-center gap-1 text-gray-500">
                        <Phone size={12} /> {lead.phone}
                     </span>
                )}
            </div>
            
            {(lead.rating || 0) > 0 && (
                <div className="flex items-center gap-1 mt-1 text-yellow-600">
                    <Star size={12} fill="currentColor" />
                    <span className="font-bold">{lead.rating}</span>
                    <span className="text-gray-400">({lead.reviews} reviews)</span>
                </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
            {lead.description}
          </p>
          
          {lead.health && lead.health.reasons.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                  {lead.health.reasons.slice(0,2).map((r, i) => (
                      <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{r}</span>
                  ))}
              </div>
          )}
        </div>

        <div className="flex flex-col items-end pl-4 gap-2">
            {/* Health Score Badge */}
            {lead.health && (
                <div className={`flex flex-col items-center justify-center px-2 py-1 rounded border ${getHealthColor(lead.health.label)}`}>
                    <span className="text-xs font-bold uppercase">{lead.health.label}</span>
                    <span className="text-lg font-black leading-none">{lead.health.score}</span>
                </div>
            )}
          
          <ChevronRight className={`mt-2 text-gray-300 group-hover:text-indigo-400 ${selected ? 'text-indigo-600' : ''}`} size={20} />
        </div>
      </div>
      
      {lead.status === 'disqualified' && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-lg pointer-events-none">
              <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
                  Disqualified by AI
              </span>
          </div>
      )}
    </div>
  );
};