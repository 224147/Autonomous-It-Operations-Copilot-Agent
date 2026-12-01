import {
  AlertTriangle,
  Clock,
  Cpu,
  Database,
  MemoryStick,
  Server,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export type TemplateIconName = 'cpu' | 'db' | 'server' | 'clock' | 'memory' | 'alert';

export type TemplateCategory = 'Performance' | 'Database' | 'Availability' | 'Errors';

export interface InvestigationTemplate {
  icon: TemplateIconName;
  title: string;
  desc: string;
  category: TemplateCategory;
}

export const templates: readonly InvestigationTemplate[] = [
  {
    icon: 'cpu',
    title: 'High CPU Usage',
    desc: 'Investigate unusual processor utilization and resource-heavy processes.',
    category: 'Performance',
  },
  {
    icon: 'db',
    title: 'Database Issues',
    desc: 'Find slow queries, connection failures and database bottlenecks.',
    category: 'Database',
  },
  {
    icon: 'server',
    title: 'Service Not Responding',
    desc: 'Investigate crashes, unavailable services and failed dependencies.',
    category: 'Availability',
  },
  {
    icon: 'clock',
    title: 'Application Latency',
    desc: 'Trace slow requests and identify delayed downstream services.',
    category: 'Performance',
  },
  {
    icon: 'memory',
    title: 'Memory Issues',
    desc: 'Look for memory leaks, spikes and resource exhaustion.',
    category: 'Performance',
  },
  {
    icon: 'alert',
    title: 'Unexpected Errors',
    desc: 'Correlate error spikes with recent changes and events.',
    category: 'Errors',
  },
];

const templateIcons: Record<TemplateIconName, LucideIcon> = {
  cpu: Cpu,
  db: Database,
  server: Server,
  clock: Clock,
  memory: MemoryStick,
  alert: AlertTriangle,
};

export const iconFor = (name: TemplateIconName): LucideIcon => templateIcons[name] ?? Zap;
