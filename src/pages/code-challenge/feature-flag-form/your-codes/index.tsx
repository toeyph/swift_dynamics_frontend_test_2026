import { useForm } from '@tanstack/react-form'
import { FlagIcon, SlidersHorizontalIcon, UsersIcon } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useCopyState } from './clipboard'
import { DefaultRuleSection } from './components/default-rule-section'
import { FlagHero } from './components/flag-hero'
import { GroupsSection } from './components/groups-section'
import { JsonPreview } from './components/json-preview'
import { MetadataSection } from './components/metadata-section'
import { SectionNav } from './components/section-nav'
import type { NavItem } from './components/section-nav'
import { Backdrop, SectionCard } from './components/soft-ui'
import { SummaryCard } from './components/summary-card'
import { TargetingRulesSection } from './components/targeting-rules-section'
import { VariationsSection } from './components/variations-section'
import { createDefaultFeatureFlag } from './default-values'
import { flattenGroupOptions } from './group-options'
import { featureFlagSchema } from './schema'
import { eyebrowLabel } from './style-tokens'
import { buildFeatureFlagOutput } from './transform'
import type { FeatureFlag, FeatureFlagFormShape, TargetGroup } from './types'

const NAV_ITEMS: NavItem[] = [
  {
    id: 'section-details',
    label: 'Details & Variations',
    shortLabel: 'Details',
    icon: SlidersHorizontalIcon,
  },
  {
    id: 'section-groups',
    label: 'Groups & Roles',
    shortLabel: 'Groups',
    icon: UsersIcon,
  },
  {
    id: 'section-targeting',
    label: 'Targeting Rules',
    shortLabel: 'Rules',
    icon: FlagIcon,
  },
]

function YourCode() {
  const { copyState, copy } = useCopyState()

  const form = useForm({
    defaultValues:
      createDefaultFeatureFlag() as unknown as FeatureFlagFormShape,
    validators: {
      onChange: featureFlagSchema as never,
    },
    onSubmit: async ({ value }) => {
      const output = buildFeatureFlagOutput(value as unknown as FeatureFlag)
      await copy(JSON.stringify(output, null, 2))
    },
  })

  return (
    <section className="relative isolate space-y-6">
      <Backdrop />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="space-y-6"
      >
        <FlagHero form={form} copyState={copyState} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,400px)] lg:items-start">
          {/* ── คอลัมน์ฟอร์ม ── */}
          <div className="min-w-0 space-y-5">
            <SectionNav items={NAV_ITEMS} />

            <SectionCard
              id="section-details"
              icon={SlidersHorizontalIcon}
              gradient="violet"
              title="Details & Variations"
              description="Flag description, the set of variations, and the default variation"
            >
              <div className="space-y-8">
                <MetadataSection form={form} />
                <div>
                  <p className={cn(eyebrowLabel, 'mb-3')}>Variations</p>
                  <VariationsSection form={form} />
                </div>
                <DefaultRuleSection form={form} />
              </div>
            </SectionCard>

            <SectionCard
              id="section-groups"
              icon={UsersIcon}
              gradient="sky"
              title="Groups & Roles"
              description="Nestable target groups you can reference in targeting rules"
            >
              <GroupsSection form={form} />
            </SectionCard>

            <SectionCard
              id="section-targeting"
              icon={FlagIcon}
              gradient="amber"
              title="Targeting Rules"
              description="Nested AND/OR conditions — drag to reorder"
            >
              <form.Subscribe
                selector={(state: any) => state.values.groups as TargetGroup[]}
              >
                {(groups: TargetGroup[]) => (
                  <TargetingRulesSection
                    form={form}
                    availableGroups={flattenGroupOptions(groups)}
                  />
                )}
              </form.Subscribe>
            </SectionCard>
          </div>

          {/* ── คอลัมน์สรุป + JSON (sticky) ── */}
          <aside className="space-y-5 lg:sticky lg:top-4">
            <SummaryCard form={form} />
            <JsonPreview form={form} />
          </aside>
        </div>
      </form>
    </section>
  )
}

export default YourCode
