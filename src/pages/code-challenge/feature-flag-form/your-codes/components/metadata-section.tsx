import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import { cn } from '#/lib/utils'
import { firstFieldError, shouldShowFieldError } from '../form-errors'
import { fieldStyle } from '../style-tokens'
import type { FormInstance } from '../types'

interface MetadataSectionProps {
  form: FormInstance
}

export function MetadataSection({ form }: MetadataSectionProps) {
  return (
    <form.Field name="description">
      {(field: any) => {
        const showError = shouldShowFieldError(field.state.meta)
        return (
          <div>
            <Label htmlFor="flag-description" className="mb-1.5">
              Description
            </Label>
            <Textarea
              id="flag-description"
              placeholder="Describe what this flag does"
              value={field.state.value}
              aria-invalid={showError}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              className={cn(fieldStyle, 'min-h-20')}
            />
            {showError && (
              <p className="mt-1 text-xs text-destructive">
                {firstFieldError(field.state.meta.errors)}
              </p>
            )}
          </div>
        )
      }}
    </form.Field>
  )
}
