import type { CapabilityCategory, CapabilityDefinition, CapabilityId, CapabilityResult, CompatibilityData, CompatibilityDataV2, Dialect, TargetDefinition, TargetId } from './types'
import _compatData from '../data.json'
import { capabilities, targets } from './catalog'

export * from './catalog'
export * from './db0'
export * from './types'

export const compatData = _compatData as unknown as CompatibilityDataV2

export function isSupported(data: CompatibilityData, target: TargetId, capability: CapabilityId): boolean {
  return data[target]?.[capability]?.supported ?? false
}

export function getResult(data: CompatibilityData, target: TargetId, capability: CapabilityId): CapabilityResult | undefined {
  return data[target]?.[capability]
}

export function getTargetsByDialect(dialect: Dialect): TargetDefinition[] {
  return targets.filter(t => t.dialect === dialect)
}

export function getCapabilitiesByCategory(category: CapabilityCategory): CapabilityDefinition[] {
  return capabilities.filter(c => c.category === category)
}

// V2 helpers
export function isSupportedV2(data: CompatibilityDataV2, target: TargetId, category: string, capabilityId: string): boolean {
  return data.sql?.[category as CapabilityCategory]?.[capabilityId]?.support[target]?.supported ?? false
}

export function getResultV2(data: CompatibilityDataV2, target: TargetId, category: string, capabilityId: string): { supported: boolean, notes?: string, error?: string } | undefined {
  return data.sql?.[category as CapabilityCategory]?.[capabilityId]?.support[target]
}

export function getTargetsByDialectV2(data: CompatibilityDataV2, dialect: Dialect): TargetId[] {
  return (Object.entries(data.__meta.targets) as [TargetId, { dialect: Dialect }][])
    .filter(([_, meta]) => meta.dialect === dialect)
    .map(([id]) => id)
}

export function getCoverageV2(data: CompatibilityDataV2, target: TargetId): { supported: number, total: number, percentage: number } {
  let supported = 0
  let total = 0
  for (const cat of Object.values(data.sql)) {
    for (const cap of Object.values(cat)) {
      total++
      if (cap.support[target]?.supported)
        supported++
    }
  }
  return { supported, total, percentage: total > 0 ? Math.round((supported / total) * 100) : 0 }
}
