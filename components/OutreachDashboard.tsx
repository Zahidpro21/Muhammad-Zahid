import React, { useState } from 'react';
import { Lead, OutreachCampaign } from '../types';
import { Mail, Play, Plus, Trash2, Calendar, CheckCircle } from 'lucide-react';

interface OutreachDashboardProps {
  leads: Lead[];
}

export const OutreachDashboard: React.FC<OutreachDashboardProps> = ({ leads }) => {
  const [campaigns, setCampaigns] = useState<OutreachCampaign[]>([
    { id: '1', name: 'Dentists in Austin - Cold', leads: [], status: 'Draft', createdAt: new Date() }
  ]);

  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);

  const createCampaign = () => {
    const newCamp: OutreachCampaign = {
      id: Date.now().toString(),
      name: 'New Campaign',
      leads: [],
      status: 'Draft',
      createdAt: new Date()
    };
    setCampaigns([...campaigns, newCamp]);
  };

  const getCampaign = (id: string) => campaigns.find(c => c.id === id);

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Outreach Automation</h2>
          <p className="text-gray-500 text-sm">Manage bulk email sequences</p>
        </div>
        <button 
          onClick={createCampaign}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-2 hover:bg-indigo-700 text-sm font-medium"
        >
          <Plus size={16} /> New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Campaign List */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Campaigns</h3>
          <div className="space-y-2">
            {campaigns.map(camp => (
              <div 
                key={camp.id}
                onClick={() => setSelectedCampaign(camp.id)}
                className={`p-3 rounded-lg cursor-pointer border transition-all ${
                  selectedCampaign === camp.id ? 'bg-white border-indigo-500 shadow-sm' : 'bg-white border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-medium text-gray-800">{camp.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                    camp.status === 'Draft' ? 'bg-gray-200 text-gray-600' : 'bg-green-100 text-green-700'
                  }`}>
                    {camp.status}
                  </span>
                </div>
                <div className="mt-2 text-xs text-gray-500 flex gap-3">
                  <span className="flex items-center gap-1"><Mail size={12} /> {camp.leads.length} Leads</span>
                  <span className="flex items-center gap-1"><Calendar size={12} /> {camp.createdAt.toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Campaign Details */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-dashed border-gray-300 flex items-center justify-center">
           {!selectedCampaign ? (
             <div className="text-center text-gray-400">
               <Mail size={48} className="mx-auto mb-2 opacity-50" />
               <p>Select a campaign to manage</p>
             </div>
           ) : (
             <div className="w-full h-full p-6 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-800">{getCampaign(selectedCampaign)?.name}</h3>
                    <div className="flex gap-2">
                         <button className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg flex items-center gap-1 hover:bg-indigo-700">
                            <Play size={14} /> Start Sequence
                         </button>
                    </div>
                </div>

                <div className="flex-1 bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-700 mb-2">Sequence Steps</h4>
                    <div className="space-y-3">
                        {['Day 1: Intro Email', 'Day 2: Value Drop', 'Day 4: Breakup'].map((step, i) => (
                            <div key={i} className="bg-white p-3 rounded border border-gray-200 flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                    {i + 1}
                                </div>
                                <span className="text-sm font-medium text-gray-700">{step}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100 text-sm text-yellow-800 flex items-start gap-2">
                    <CheckCircle size={16} className="mt-0.5" />
                    <p>
                        This is a simulation. To send real emails, integration with SMTP or Gmail API is required. 
                        Currently, this dashboard manages the workflow state.
                    </p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};