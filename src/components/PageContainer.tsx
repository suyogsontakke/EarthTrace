/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';

interface PageContainerProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
}

export default function PageContainer({ title, subtitle, children, actions }: PageContainerProps) {
  return (
    <div className="w-full min-w-0 mx-auto space-y-6 text-[#F0EBDD] overflow-x-hidden">
      {title && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <h1 className="text-2xl md:text-[28px] leading-tight font-medium text-[#F0EBDD] truncate">{title}</h1>
            {subtitle && <p className="text-sm text-[#A3A9B8] mt-1 max-w-3xl break-words">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className="w-full max-w-full min-w-0">{children}</div>
    </div>
  );
}
