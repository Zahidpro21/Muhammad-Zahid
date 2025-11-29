import React, { useState } from 'react';
import { LeadFinder } from './components/LeadFinder';
import { LeadCard } from './components/LeadCard';
import { AuditView } from './components/AuditView';
import { OutreachDashboard } from './components/OutreachDashboard';
import { EmailModal } from './components/EmailModal';
import { findLeads, auditBusiness } from './services/geminiService';
import { generateLeadEmails } from './services/emailService';
import { Lead, SearchParams } from './types';
import { Download, LayoutGrid, Link2, Send, Search as SearchIcon } from 'lucide-react';

const App: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [auditingId, setAuditingId] = useState<string | null>(null);
  const [generatingEmailId, setGeneratingEmailId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'finder' | 'outreach'>('finder');
  const [showEmailModalLead, setShowEmailModalLead] = useState<Lead | null>(null);

  const handleFindLeads = async (params: SearchParams) => {
    setLoading(true);
    setLeads([]);
    setSelectedLeadId(null);
    try {
      const newLeads = await findLeads(params);
      if (newLeads.length === 0) {
        alert("AI found no leads matching your strict filters. Try relaxing the filters (e.g., uncheck 'Must have Email').");
      }
      setLeads(newLeads);
    } catch (error: any) {
      console.error(error);
      alert(`Error: ${error.message || "Failed to find leads."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLead = (lead: Lead) => {
    setSelectedLeadId(lead.id);
  };

  const handleAudit = async () => {
    if (!selectedLeadId) return;
    const lead = leads.find(l => l.id === selectedLeadId);
    if (!lead) return;

    setAuditingId(selectedLeadId);
    try {
      const result = await auditBusiness(lead);
      setLeads(prev => prev.map(l => 
        l.id === selectedLeadId 
          ? { ...l, ...result, status: 'audited' as const } 
          : l
      ));
    } catch (error) {
      alert("Audit failed.");
    } finally {
      setAuditingId(null);
    }
  };

  // Deprecated in favor of Modal, but kept for AuditView internal button
  const handleGenerateEmails = async () => {
    if (!selectedLeadId) return;
    const lead = leads.find(l => l.id === selectedLeadId);
    if (!lead || !lead.audit) {
        alert("Please audit the business first.");
        return;
    }

    setGeneratingEmailId(selectedLeadId);
    try {
      const sequence = await generateLeadEmails(lead);
      setLeads(prev => prev.map(l => 
        l.id === selectedLeadId 
          ? { ...l, emails: sequence } 
          : l
      ));
    } catch (error) {
      alert("Email generation failed.");
    } finally {
      setGeneratingEmailId(null);
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) return;

    // Headers
    const headers = ["Name", "Platform", "Website", "Email", "Health Score", "Health Label", "Service Needed"];
    const rows = leads.map(l => {
      return [
        l.name,
        l.source,
        l.website,
        l.email || "Not Found",
        l.health?.score || 0,
        l.health?.label || "Low",
        l.audit?.serviceNeeded || "N/A",
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "leads_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedLead = leads.find(l => l.id === selectedLeadId);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              {/* Logo Logic: Try to load 'logo.png', fallback to Icon */}
              <div className="flex items-center gap-2">
                  <img 
                    src="/logo.png" 
                    alt="Logo" 
                    className="h-10 w-auto object-contain hidden sm:block"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                            const iconDiv = parent.querySelector('.fallback-icon');
                            if (iconDiv) iconDiv.classList.remove('hidden');
                        }
                    }} 
                  />
                  {/* Fallback Icon if logo.png is missing */}
                  <div className="fallback-icon bg-indigo-600 p-2 rounded-lg text-white sm:hidden">
                    <Link2 size={24} className="transform -rotate-45" />
                  </div>
              </div>
              
              <span className="font-extrabold text-2xl tracking-tight text-gray-900 flex items-center gap-1">
                ZaHunt <span className="text-indigo-600">AI</span>
              </span>
            </div>
            
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setCurrentView('finder')}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === 'finder' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-900'}`}
                >
                    <SearchIcon size={16} /> Lead Finder
                </button>
                <button 
                    onClick={() => setCurrentView('outreach')}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === 'outreach' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:text-gray-900'}`}
                >
                    <Send size={16} /> Outreach Dashboard
                </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {currentView === 'finder' ? (
            <>
                <LeadFinder onFind={handleFindLeads} isLoading={loading} />

                <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-320px)] min-h-[600px]">
                
                {/* Left Column: List */}
                <div className="w-full lg:w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center gap-2 text-gray-600">
                        <LayoutGrid size={18} />
                        <span className="font-semibold">{leads.length} Leads Found</span>
                    </div>
                    {leads.length > 0 && (
                        <button 
                            onClick={handleExportCSV}
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded hover:bg-indigo-100 transition-colors"
                        >
                            <Download size={12} /> CSV
                        </button>
                    )}
                    </div>
                    
                    <div className="overflow-y-auto flex-1 p-3 space-y-3">
                    {leads.length === 0 && !loading && (
                        <div className="text-center py-20 text-gray-400 px-4">
                        <p>No leads yet. Start hunting above.</p>
                        </div>
                    )}
                    {loading && (
                        <div className="space-y-3">
                            {[1,2,3].map(i => (
                                <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse"></div>
                            ))}
                        </div>
                    )}
                    {leads.map(lead => (
                        <div key={lead.id} className="relative group">
                            <LeadCard 
                                lead={lead} 
                                selected={lead.id === selectedLeadId}
                                onSelect={handleSelectLead}
                            />
                            {/* Quick Email Button overlay */}
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setShowEmailModalLead(lead); }}
                                    className="bg-indigo-600 text-white p-1.5 rounded-full shadow-lg hover:bg-indigo-700"
                                    title="Quick Write Email"
                                >
                                    <Send size={12} />
                                </button>
                            </div>
                        </div>
                    ))}
                    </div>
                </div>

                {/* Right Column: Details */}
                <div className="w-full lg:w-2/3 h-full">
                    {selectedLead ? (
                    <AuditView 
                        lead={selectedLead} 
                        isAuditing={auditingId === selectedLead.id}
                        onAudit={handleAudit}
                        onGenerateEmails={handleGenerateEmails}
                        isGeneratingEmails={generatingEmailId === selectedLead.id}
                    />
                    ) : (
                    <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-400 font-medium">Select a lead to audit</p>
                    </div>
                    )}
                </div>

                </div>
            </>
        ) : (
            <OutreachDashboard leads={leads} />
        )}
      </main>

      {/* Global Email Modal */}
      {showEmailModalLead && (
          <EmailModal 
            lead={showEmailModalLead} 
            onClose={() => setShowEmailModalLead(null)} 
          />
      )}

    </div>
  );
};

export default App;