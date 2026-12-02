import React, { useState } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  HomeIcon,
  LinkIcon,
} from '@heroicons/react/24/outline';
import {
  buildPagePath,
  buildRedirectPath,
  PAGE_ROUTE_CONFIG,
  type AppPage,
} from '../lib/seoRouting';

interface PageNavigationBarProps {
  page: AppPage;
  canGoBack: boolean;
  canGoForward: boolean;
  propertyId?: string;
  propertyTitle?: string;
  neighborhoodId?: string;
  neighborhoodName?: string;
  onGoBack: () => void;
  onGoForward: () => void;
  onGoHome: () => void;
}

export const PageNavigationBar: React.FC<PageNavigationBarProps> = ({
  page,
  canGoBack,
  canGoForward,
  propertyId,
  propertyTitle,
  neighborhoodId,
  neighborhoodName,
  onGoBack,
  onGoForward,
  onGoHome,
}) => {
  const [copiedType, setCopiedType] = useState<'page' | 'redirect' | null>(null);

  if (page === 'home') return null;

  const routeDef = PAGE_ROUTE_CONFIG[page] || PAGE_ROUTE_CONFIG.home;
  const pagePath = buildPagePath(page, { propertyId, neighborhoodId });
  const redirectPath = buildRedirectPath(page, { propertyId, neighborhoodId });
  const currentLabel =
    page === 'property-detail' && propertyTitle
      ? propertyTitle
      : page === 'neighborhood-explorer' && neighborhoodName
      ? neighborhoodName
      : routeDef.label;

  const copyLink = async (relativePath: string, kind: 'page' | 'redirect') => {
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${relativePath}` : relativePath;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedType(kind);
    window.setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <nav
      aria-label="Page navigation and redirect links"
      className="border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-0.5">
            <button
              type="button"
              onClick={onGoBack}
              disabled={!canGoBack}
              title="Go Back"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={onGoForward}
              disabled={!canGoForward}
              title="Go Forward"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <span>Forward</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <ol className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
                className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <HomeIcon className="w-3.5 h-3.5" />
                <span>Home</span>
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-[320px]">
              {currentLabel}
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={pagePath}
            onClick={(e) => {
              e.preventDefault();
              copyLink(pagePath, 'page');
            }}
            title={`Copy canonical page link (${pagePath})`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-[11px] transition-colors whitespace-nowrap"
          >
            {copiedType === 'page' ? (
              <CheckIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <LinkIcon className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{copiedType === 'page' ? 'Page Link Copied' : pagePath}</span>
          </a>

          <button
            type="button"
            onClick={() => copyLink(redirectPath, 'redirect')}
            title={`Copy redirect link (${redirectPath})`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#0F2D25]/25 dark:border-[#C9A35D]/40 bg-[#0F2D25]/5 dark:bg-[#C9A35D]/10 hover:bg-[#0F2D25]/10 text-[#0F2D25] dark:text-[#C9A35D] font-semibold text-[11px] transition-colors whitespace-nowrap"
          >
            {copiedType === 'redirect' ? (
              <CheckIcon className="w-3.5 h-3.5" />
            ) : (
              <LinkIcon className="w-3.5 h-3.5" />
            )}
            <span>{copiedType === 'redirect' ? 'Redirect Copied' : `Redirect: ${redirectPath}`}</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default PageNavigationBar;
