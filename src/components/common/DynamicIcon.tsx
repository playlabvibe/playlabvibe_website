import {
  Blocks,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Layout,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  Globe,
  Smartphone,
  Sparkles,
  Server,
  Cpu,
  Code2,
  Layers,
  Database,
  Shield,
  Workflow,
  Terminal,
  Layout,
  Blocks,
  Rocket,
  Zap,
}

export const SERVICE_ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP)

export function DynamicServiceIcon({
  name,
  className = 'h-5 w-5',
}: {
  name?: string | null
  className?: string
}) {
  const Icon = (name && SERVICE_ICON_MAP[name]) || Layers
  return <Icon className={className} />
}
