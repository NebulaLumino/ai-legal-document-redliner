'use client';

import { useState } from 'react';

const DOCUMENT_TYPES = [
  'Non-Disclosure Agreement (NDA)',
  'Service Agreement / Master Services Agreement (MSA)',
  'Employment Agreement',
  'Lease Agreement',
  'Terms of Service / Privacy Policy',
  'Licensing Agreement',
  'Purchase Agreement',
  'Settlement Agreement',
  'General Contract',
];

const FOCUS_AREAS = [
  'Liability & Risk Allocation',
  'Intellectual Property Rights',
  'Payment & Compensation Terms',
  'Termination Clauses',
  'Confidentiality Obligations',
  'Indemnification',
  'Dispute Resolution',
  'Compliance & Regulatory',
  'Force Majeure',
  'Data Protection & Privacy',
];

export default function LegalDocumentRedlinerPage() {
  const [documentText, setDocumentText] = useState('');
  const [documentType, setDocumentType] = useState(DOCUMENT_TYPES[0]);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFocusArea = (area: string) => {
    setFocusAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleGenerate = async () => {
    if (!documentText.trim()) return;
    setLoading(true);
    setOutput('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText, documentType, focusAreas: focusAreas.join(', ') }),
      });
      const text = await res.text();
      setOutput(text);
    } catch {
      setOutput('Error generating analysis. Please try again.');
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#1a1a2e] text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-200 bg-clip-text text-transparent mb-2">
            ⚖️ Legal Document Redliner
          </h1>
          <p className="text-gray-400 text-lg">
            Analyze legal documents with tracked changes, clause analysis, and risk assessment.
          </p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <label className="block text-sm font-semibold text-purple-300 mb-2">Document Type</label>
            <select
              value={documentType}
              onChange={e => setDocumentType(e.target.value)}
              className="w-full bg-[#0a0a0f] border border-purple-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
            >
              {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              Focus Areas <span className="text-gray-500 font-normal">(select multiple)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {FOCUS_AREAS.map(area => (
                <button
                  key={area}
                  onClick={() => toggleFocusArea(area)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                    focusAreas.includes(area)
                      ? 'bg-purple-600 border-purple-500 text-white'
                      : 'bg-white/5 border-white/20 text-gray-300 hover:border-purple-500/50'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              Document Text <span className="text-red-400">*</span>
            </label>
            <textarea
              value={documentText}
              onChange={e => setDocumentText(e.target.value)}
              placeholder="Paste your legal document text here..."
              rows={14}
              className="w-full bg-[#0a0a0f] border border-purple-500/30 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 font-mono text-sm resize-y"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !documentText.trim()}
            className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-purple-600 to-purple-400 hover:from-purple-500 hover:to-purple-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-900/30"
          >
            {loading ? '🔄 Analyzing Document...' : '🔍 Analyze & Redline Document'}
          </button>
        </div>

        {output && (
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="font-bold text-purple-300">📋 Redlined Document Analysis</h2>
              <button
                onClick={handleCopy}
                className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-semibold transition-colors"
              >
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
            </div>
            <div className="p-6 overflow-x-auto">
              <div className="prose prose-invert prose-purple max-w-none whitespace-pre-wrap text-gray-200 leading-relaxed">
                {output.split('\n').map((line, i) => {
                  if (line.startsWith('**') && line.endsWith('**') && !line.includes('\n')) {
                    return <h3 key={i} className="text-purple-300 font-bold mt-4 mb-2">{line.replace(/\*\*/g, '')}</h3>;
                  }
                  if (line.includes('[ADDED]') || line.includes('[DELETED]') || line.includes('[REVISED]')) {
                    const color = line.includes('[ADDED]') ? 'text-green-400' : line.includes('[DELETED]') ? 'text-red-400' : 'text-yellow-400';
                    return <p key={i} className={`${color} font-mono text-sm`}>{line}</p>;
                  }
                  if (line.startsWith('|')) {
                    return <div key={i} className="text-purple-200 font-mono text-sm">{line}</div>;
                  }
                  return <p key={i} className="text-gray-300">{line || '\u00A0'}</p>;
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
