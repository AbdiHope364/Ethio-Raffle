'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  FileText,
  Flag,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { AdminShell } from '../../components/AdminShell';

const governanceSections = [
  {
    label: 'KYC Verification',
    description: 'Review seller and customer identity verification.',
    href: '/governance/kyc',
    icon: ShieldCheck,
  },
  {
    label: 'Moderation',
    description: 'Review raffle and seller moderation actions.',
    href: '/governance/moderation',
    icon: Flag,
  },
  {
    label: 'Risk Management',
    description: 'Inspect and resolve operational risk alerts.',
    href: '/governance/risk',
    icon: AlertTriangle,
  },
  {
    label: 'Audit Logs',
    description: 'Review administrative actions and security events.',
    href: '/governance/audit-logs',
    icon: FileText,
  },
  {
    label: 'Privacy Requests',
    description: 'Process privacy and data subject requests.',
    href: '/governance/privacy',
    icon: Lock,
  },
];

export default function GovernanceOverviewPage() {
  return (
    <AdminShell
      title="Governance Overview"
      description="Compliance, risk, moderation, audit, and privacy operations."
      breadcrumbs={[{ label: 'Governance' }]}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {governanceSections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="rounded-xl border border-admin-border bg-admin-card p-5 hover:border-admin-accent transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-admin-accent/10 border border-admin-accent/20 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-admin-accent" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-admin-text">{section.label}</h2>
                  <p className="mt-1 text-xs text-admin-muted leading-relaxed">
                    {section.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </AdminShell>
  );
}
