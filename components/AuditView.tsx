import React, { useState } from 'react';
import { Lead, EmailDraft } from '../types';
import { AlertTriangle, CheckCircle, Copy, Mail, TrendingUp, XCircle, RefreshCw, Briefcase } from 'lucide-react';

interface AuditViewProps {
  lead: Lead;
  isAuditing: boolean;
  onAudit: () => void;
  onGenerateEmails: () => void;
  isGeneratingEmails: boolean;
}

export const AuditView: React.FC<AuditViewProps> = ({ 
  lead, 
  isAuditing, 
  onAudit, 
  onGenerateEmails,
  isGeneratingEmails 
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'email'>('audit');

  if (lead.status === 'new' && !lead.audit) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
          <TrendingUp size={32} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Audit</h3>
        <p className="text-gray-500 max-w-md mb-6">
          Run an AI-powered audit on <strong>{lead.name}</strong> to uncover UX issues, SEO gaps, and match them with the best services to sell.
        </p>
        <button
          onClick={onAudit}
          disabled={isAuditing}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg hover:shadow-indigo-500/30"
        >
          {isAuditing ? (
            <>
              <RefreshCw className="animate-spin" size={20} /> Analyzing...
            </>
          ) : (
            <>
              Start Deep Audit
            </>
          )}
        </button>
      </div>
    );
  }

  const { audit, emails } = lead;

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{lead.name}</h2>
          <p className="text-sm text-gray-500 mt-1">Audit Score</p>
        </div>
        <div className="flex items-center gap-2">
            <div className="text-right">
                <span className="block text-3xl font-black text-indigo-600">{lead.score}/100</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {lead.score >= 70 ? 'Hot Lead' : lead.score >= 30 ? 'Medium Lead' : 'Weak Lead'}
                </span>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-4 text-sm font-medium text-center border-b-2 transition-colors ${
            activeTab === 'audit' 
              ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          Audit Report
        </button>
        <button
          onClick={() => setActiveTab('email')}
          className={`flex-1 py-4 text-sm font-medium text-center border-b-2 transition-colors ${
            activeTab === 'email' 
              ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          Email Sequence
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'audit' && audit && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Service Matcher */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-xl text-white shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="text-indigo-200" size={20} />
                <h3 className="text-sm uppercase tracking-wider font-bold text-indigo-100">Top 3 Services to Sell</h3>
              </div>
              
              <div className="grid gap-3">
                {audit.suggestedServices && audit.suggestedServices.map((service, idx) => (
                  <div key={idx} className="flex items-center gap-4 bg-white/10 p-3 rounded-lg backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white text-indigo-600 flex items-center justify-center font-bold shadow-sm">
                      {idx + 1}
                    </div>
                    <span className="font-bold text-lg">{service}</span>
                  </div>
                ))}
                
                {/* Fallback if old data structure */}
                {(!audit.suggestedServices || audit.suggestedServices.length === 0) && (
                   <div className="flex items-center gap-4 bg-white/10 p-3 rounded-lg backdrop-blur-sm border border-white/10">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white text-indigo-600 flex items-center justify-center font-bold shadow-sm">1</div>
                    <span className="font-bold text-lg">{audit.serviceNeeded}</span>
                  </div>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t border-indigo-400/30">
                <p className="text-indigo-100 text-sm opacity-90 leading-relaxed italic">
                  "{audit.scoreReason}"
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <IssueList title="UX Issues" items={audit.uxIssues} icon={<AlertTriangle className="text-orange-500" />} />
                <IssueList title="SEO Issues" items={audit.seoIssues} icon={<TrendingUp className="text-blue-500" />} />
                <IssueList title="Social Media" items={audit.socialIssues} icon={<AlertTriangle className="text-pink-500" />} />
                <IssueList title="Marketing Gaps" items={audit.marketingGaps} icon={<XCircle className="text-red-500" />} />
            </div>

          </div>
        )}

        {activeTab === 'email' && (
          <div className="h-full flex flex-col">
            {!emails ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                 <Mail size={48} className="text-gray-300 mb-4" />
                 <p className="text-gray-500 mb-4">No email sequence generated yet.</p>
                 <button 
                    onClick={onGenerateEmails}
                    disabled={isGeneratingEmails}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                 >
                    {isGeneratingEmails ? 'Writing Magic...' : 'Generate 4-Step Sequence'}
                 </button>
              </div>
            ) : (
              <div className="space-y-8 animate-fadeIn">
                 <EmailCard title="1. Cold Outreach (Urgency + Guarantee)" email={emails.coldEmail} />
                 <EmailCard title="2. Follow Up (24h)" email={emails.followUp1} />
                 <EmailCard title="3. Follow Up (48h)" email={emails.followUp2} />
                 <EmailCard title="4. The Breakup" email={emails.breakupEmail} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const IssueList: React.FC<{title: string, items: string[], icon: React.ReactNode}> = ({title, items, icon}) => (
    <div className="bg-white p-5 rounded-lg border border-gray-100 shadow-sm h-full">
        <div className="flex items-center gap-2 mb-3">
            {icon}
            <h4 className="font-semibold text-gray-800">{title}</h4>
        </div>
        <ul className="space-y-2">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="mt-1.5 block min-w-[6px] w-[6px] h-[6px] rounded-full bg-gray-300 flex-shrink-0"></span>
                    <span className="leading-relaxed">{item}</span>
                </li>
            ))}
            {items.length === 0 && <li className="text-sm text-gray-400 italic">No major issues detected.</li>}
        </ul>
    </div>
);

const EmailCard: React.FC<{title: string, email: EmailDraft | string}> = ({title, email}) => {
    const [copied, setCopied] = useState(false);

    // Handle backward compatibility where email might be a string
    const subject = typeof email === 'string' ? 'No Subject' : email.subject;
    const body = typeof email === 'string' ? email : email.body;

    const handleCopy = () => {
        navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                <h4 className="font-semibold text-gray-700 text-sm">{title}</h4>
                <button 
                    onClick={handleCopy}
                    className="text-gray-500 hover:text-indigo-600 transition-colors" 
                    title="Copy full email"
                >
                    {copied ? <CheckCircle size={16} className="text-green-500"/> : <Copy size={16} />}
                </button>
            </div>
            <div className="p-4 bg-white">
                <div className="mb-2 text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
                    Subject: {subject}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                    {body}
                </pre>
            </div>
        </div>
    )
}