'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CustomizationPreferences, StoryDraft } from '@/types/autobiography';
import { exportAutobiographyToDocx, exportAutobiographyToPdf } from '@/utils/exporters';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';

interface ExportPanelProps {
  customization: CustomizationPreferences;
  activeDraft?: StoryDraft;
  onCreateShareLink: (expiresAt?: string) => Promise<string | null>;
}

export function ExportPanel({ customization, activeDraft, onCreateShareLink }: ExportPanelProps) {
  const [expiresAt, setExpiresAt] = useState('');
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handlePdfExport = async () => {
    if (!activeDraft) {
      toast.error('Please generate or select a draft before exporting.');
      return;
    }
    setIsExporting(true);
    try {
      await exportAutobiographyToPdf({ draft: activeDraft, customization });
      toast.success('PDF exported');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDocxExport = async () => {
    if (!activeDraft) {
      toast.error('Please generate or select a draft before exporting.');
      return;
    }
    setIsExporting(true);
    try {
      await exportAutobiographyToDocx({ draft: activeDraft, customization });
      toast.success('DOCX exported');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareLink = async () => {
    const id = await onCreateShareLink(expiresAt || undefined);
    if (id) {
      const url = `${window.location.origin}/share/${id}`;
      setShareUrl(url);
      navigator.clipboard
        .writeText(url)
        .then(() => toast.success('Shareable link copied to clipboard'))
        .catch(() => toast.success('Shareable link created'));
    }
  };

  return (
    <Card>
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-semibold text-white">Export & Share</h3>
          <p className="text-sm text-slate-400">
            Download your autobiography or create a secure shareable link for friends and collaborators.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Button onClick={handlePdfExport} disabled={isExporting} className="w-full">
            Export PDF
          </Button>
          <Button onClick={handleDocxExport} disabled={isExporting} className="w-full">
            Export DOCX
          </Button>
          <div className="flex flex-col gap-2">
            <Input
              type="date"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              placeholder="Expiration date (optional)"
            />
            <Button onClick={handleShareLink} className="w-full">
              Create Share Link
            </Button>
          </div>
        </div>
        {shareUrl && (
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-300">
            <p className="font-medium text-white">Share Link</p>
            <p className="break-words text-slate-300">{shareUrl}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
