import Editor from '@monaco-editor/react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import {
  AlertTriangleIcon,
  BracesIcon,
  CheckIcon,
  CopyIcon,
} from 'lucide-react'
import { cn } from '#/lib/utils'
import { useCopyState } from '../clipboard'
import { cardSurface } from '../style-tokens'
import { buildFeatureFlagOutput } from '../transform'
import type { FeatureFlag, FormInstance } from '../types'
import { GradientIcon } from './soft-ui'

interface JsonPreviewProps {
  form: FormInstance
}

function useIsDarkMode() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    const root = document.documentElement
    const observer = new MutationObserver(() =>
      setIsDark(root.classList.contains('dark')),
    )
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  return isDark
}

export function JsonPreview({ form }: JsonPreviewProps) {
  const isDark = useIsDarkMode()
  const [mounted, setMounted] = useState(false)
  const { copyState, copy } = useCopyState()
  useEffect(() => setMounted(true), [])

  return (
    <div className={cn('overflow-hidden', cardSurface)}>
      <form.Subscribe selector={(state: any) => state.values}>
        {(values: FeatureFlag) => {
          const json = JSON.stringify(buildFeatureFlagOutput(values), null, 2)
          const lineCount = json.split('\n').length

          return (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-3 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <GradientIcon
                    icon={BracesIcon}
                    gradient="violet"
                    className="size-8 rounded-xl"
                    iconClassName="size-4"
                  />
                  <div className="leading-tight">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      output.json
                    </p>
                    <p className="text-[0.7rem] text-muted-foreground">
                      {lineCount} lines
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-[0.7rem] font-medium text-muted-foreground">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                    </span>
                    <span className="hidden sm:inline">Live</span>
                  </span>
                  <button
                    type="button"
                    aria-label={
                      copyState === 'error'
                        ? 'Copy JSON (last attempt failed)'
                        : 'Copy JSON'
                    }
                    title={
                      copyState === 'error'
                        ? 'Copy failed — your browser blocked clipboard access'
                        : undefined
                    }
                    onClick={() => void copy(json)}
                    className="flex size-8 items-center justify-center rounded-xl border border-slate-200/70 bg-white/60 text-slate-500 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copyState}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex"
                      >
                        {copyState === 'copied' && (
                          <CheckIcon className="size-4 text-emerald-500" />
                        )}
                        {copyState === 'error' && (
                          <AlertTriangleIcon className="size-4 text-amber-500" />
                        )}
                        {copyState === 'idle' && (
                          <CopyIcon className="size-4" />
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </div>
              </div>

              <div className="h-[40vh] sm:h-[46vh] lg:h-[52vh]">
                {!mounted && (
                  <div className="h-full animate-pulse bg-muted/50" />
                )}
                {mounted && (
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    theme={isDark ? 'vs-dark' : 'light'}
                    value={json}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      scrollBeyondLastLine: false,
                      padding: { top: 12, bottom: 12 },
                    }}
                  />
                )}
              </div>
            </>
          )
        }}
      </form.Subscribe>
    </div>
  )
}
