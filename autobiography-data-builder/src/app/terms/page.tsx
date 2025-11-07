'use client';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-3xl font-semibold text-white">Terms of Service</h1>
        <p className="text-sm text-slate-400">
          This is a placeholder terms page. Replace this content with your organization&apos;s actual terms of service.
        </p>
        <div className="space-y-4 text-sm leading-relaxed text-slate-300">
          <p>
            By using the Autobiography Data Builder, you agree to responsibly manage and protect the sensitive personal
            information you enter. You remain the owner of your data and can export or delete your content at any time.
          </p>
          <p>
            The platform relies on third-party AI services for story generation. Do not include confidential or
            regulated data in AI prompts. Ensure you have the right to share any memories, images, or references
            included in your autobiography.
          </p>
          <p>
            For full legal coverage, customize this page with detailed terms, privacy practices, and contact
            information. This sample text is provided for demonstration purposes only.
          </p>
        </div>
      </div>
    </div>
  );
}
