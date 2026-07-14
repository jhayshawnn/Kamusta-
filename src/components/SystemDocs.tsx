import React from 'react';
import { ChevronRight } from 'lucide-react';
import { WellBeingResource } from '../types';

interface SystemDocsProps {
  resources: WellBeingResource[];
  setSelectedResource: (res: WellBeingResource) => void;
}

export default function SystemDocs({ resources, setSelectedResource }: SystemDocsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {resources.map(res => (
          <div 
            key={res.id}
            onClick={() => setSelectedResource(res)}
            className="bg-brand-panel border border-brand-faint p-5 rounded-sm hover:border-brand-accent transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-mono text-[9px] bg-brand-accent/15 text-brand-accent px-2 py-0.5 border border-brand-accent/20">
                  {res.category.toUpperCase()}
                </span>
                {res.duration && <span className="font-mono text-[9px] text-brand-medium">🕒 {res.duration}</span>}
              </div>
              <h3 className="font-display text-sm font-bold text-brand-ink group-hover:text-brand-accent transition-colors">
                {res.title}
              </h3>
              <p className="text-xs text-brand-medium line-clamp-3">
                {res.description}
              </p>
            </div>
            <span className="font-mono text-[10px] text-brand-accent mt-4 flex items-center gap-1 group-hover:underline">
              OPEN ARCHIVE <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        ))}

        {resources.length === 0 && (
          <div className="col-span-2 text-center py-8 font-mono text-xs text-brand-medium">
            NO WELLBEING PROTOCOLS LOADED IN ARCHIVE
          </div>
        )}
      </div>
    </div>
  );
}
