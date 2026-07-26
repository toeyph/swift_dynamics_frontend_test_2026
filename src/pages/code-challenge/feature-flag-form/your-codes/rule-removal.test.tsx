import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useForm } from '@tanstack/react-form'
import { TargetingRulesSection } from './components/targeting-rules-section'
import { createDefaultFeatureFlag, createTargetingRule } from './default-values'
import { featureFlagSchema } from './schema'
import type { FeatureFlagFormShape, FormInstance } from './types'

afterEach(cleanup)

function Harness({
  ruleCount,
  onForm,
}: {
  ruleCount: number
  onForm: (form: FormInstance) => void
}) {
  const flag = createDefaultFeatureFlag()
  flag.key = 'my-flag'
  flag.targetingRules = Array.from({ length: ruleCount }, (_, index) => {
    const rule = createTargetingRule()
    rule.name = `rule-${index}`
    rule.variationKey = 'on'
    return rule
  })

  const form = useForm({
    defaultValues: flag as unknown as FeatureFlagFormShape,
    validators: { onChange: featureFlagSchema as never },
  })
  onForm(form)

  return <TargetingRulesSection form={form} availableGroups={[]} />
}

function setup(ruleCount: number) {
  let form: FormInstance
  render(<Harness ruleCount={ruleCount} onForm={(f) => (form = f)} />)
  const rules = () =>
    form.state.values.targetingRules as Array<{ id: string; name: string }>
  return {
    rules,
    ruleCount: () => rules().length,
    ruleNames: () => rules().map((r) => r.name),
    renderedNames: () =>
      screen
        .getAllByPlaceholderText('e.g. beta-rollout')
        .map((input) => (input as HTMLInputElement).value),
    removeAt: (index: number) =>
      fireEvent.click(screen.getAllByLabelText('Remove this rule')[index]),
    removeFirst: () =>
      fireEvent.click(screen.getAllByLabelText('Remove this rule')[0]),
    removeByName: (name: string) => {
      const index = screen
        .getAllByPlaceholderText('e.g. beta-rollout')
        .findIndex((input) => (input as HTMLInputElement).value === name)
      fireEvent.click(screen.getAllByLabelText('Remove this rule')[index])
    },
  }
}

describe('removing a targeting rule', () => {
  it('does not crash when removing the only rule', () => {
    const ui = setup(1)
    expect(ui.ruleCount()).toBe(1)

    expect(() => ui.removeFirst()).not.toThrow()
    expect(ui.ruleCount()).toBe(0)
  })

  it('does not crash when removing one of several rules', () => {
    const ui = setup(3)

    expect(() => ui.removeFirst()).not.toThrow()
    expect(ui.ruleCount()).toBe(2)
  })

  it('survives removing every rule one after another', () => {
    const ui = setup(2)

    expect(() => {
      ui.removeByName('rule-0')
      ui.removeByName('rule-1')
    }).not.toThrow()
    expect(ui.ruleCount()).toBe(0)
  })

  it('keeps showing its own data while it animates out', () => {
    const ui = setup(3)
    expect(ui.renderedNames()).toEqual(['rule-0', 'rule-1', 'rule-2'])

    ui.removeAt(0)

    expect(ui.ruleNames()).toEqual(['rule-1', 'rule-2'])
    expect(ui.renderedNames()).toEqual(['rule-0', 'rule-1', 'rule-2'])
  })

  it('does not delete a different rule when the stale X is clicked again', () => {
    const ui = setup(3)

    ui.removeAt(0)
    expect(ui.ruleNames()).toEqual(['rule-1', 'rule-2'])

    ui.removeAt(0)
    expect(ui.ruleNames()).toEqual(['rule-1', 'rule-2'])
  })
})
