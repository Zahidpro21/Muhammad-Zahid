import React, { useState } from 'react';
import { Lead, EmailSequence, EmailDraft } from '../types';
import { X, Copy, Check, Sparkles } from 'lucide-react';
import { generateLeadEmails } from '../services/emailService';

interface EmailModalProps {
  lead: Lead;
  onClose: () => void;
}

export const EmailModal: React.FC<EmailModalProps> = ({ lead, onClose }) => {
  const [emails, setEmails] = useState<EmailSequence | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeType, setActiveType] = useState<keyof EmailSequence>('coldEmail');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateLeadEmails(lead, "Direct Cold Outreach");
    setEmails(result);
    setLoading(false);
  };

  const getActiveEmail = (): EmailDraft | null => {
    if (!emails) return null;
    return emails[activeType];
  };

  const copyToClipboard = () => {
    const active = getActiveEmail();
    if (active) {
      navigator.clipboard.writeText(`Subject: ${active.subject}\n\n${active.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const activeEmail = getActiveEmail();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fadeIn">
        
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-600" />
            AI Email Writer for {lead.name}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!emails ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4 text-indigo-600">
                <Sparkles size={32} />
              </div>
              <p className="text-gray-500 mb-6 max-w-sm">
                Generate a highly personalized 4-step email sequence based on {lead.name}'s specific health score and issues.
              </p>
              <button 
                onClick={handleGenerate}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium"
              >
                {loading ? 'Writing Emails...' : 'Generate Emails'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                {(['coldEmail', 'followUp1', 'followUp2', 'breakupEmail'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setActiveType(type)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      activeType === type 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type === 'coldEmail' ? 'Intro' : type === 'breakupEmail' ? 'Breakup' : 'Follow Up'}
                  </button>
                ))}
              </div>

              {activeEmail && (
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex-1 relative group flex flex-col gap-3">
                    <button 
                      onClick={copyToClipboard}
                      className="absolute top-3 right-3 text-gray-400 hover:text-indigo-600 bg-white p-1.5 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-all"
                      title="Copy"
                    >
                      {copied ? <Check size={16} className="text-green-500"/> : <Copy size={16} />}
                    </button>
                    
                    <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Subject</span>
                        <div className="font-semibold text-gray-800 border-b border-gray-200 pb-2">
                            {activeEmail.subject}
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Body</span>
                        <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed mt-1">
                        {activeEmail.body}
                        </pre>
                    </div>
                  </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};