import { useRef, type ChangeEvent, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  Download,
  FilePlus,
  FileText,
  FolderOpen,
  ImageDown,
  Maximize,
  Play,
  Redo2,
  ShieldCheck,
  Sparkles,
  Square,
  Undo2,
} from 'lucide-react'
import { LanguageSwitch } from './components/LanguageSwitch'
import { ThemeSwitch } from './components/ThemeSwitch'
import { PropertiesPanel } from './components/PropertiesPanel'
import { ValidationPanel } from './components/ValidationPanel'
import { useInvoiceDiagram } from './hooks/useInvoiceDiagram'
import { useI18n } from './i18n/I18nContext'
import { I18nProvider } from './i18n/I18nProvider'
import { ThemeProvider } from './theme/ThemeProvider'

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <InvoiceApp />
      </I18nProvider>
    </ThemeProvider>
  )
}

function InvoiceApp() {
  const { t, text } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const diagram = useInvoiceDiagram(containerRef)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const ready = diagram.phase === 'ready'

  function onFileChosen(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) void diagram.openFile(file)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:h-screen">
      <header className="border-b bg-card">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="mark" aria-hidden="true" />
            <div>
              <p className="text-[0.68rem] font-medium tracking-widest text-muted-foreground uppercase">
                {t('app.kicker')}
              </p>
              <h1 className="text-xl leading-tight font-semibold tracking-tight">
                {t('app.title')}
              </h1>
            </div>
          </div>
          <p className="hidden min-w-0 flex-1 text-xs text-muted-foreground xl:line-clamp-2">
            {t('app.lede')}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <p
              className="mr-1 flex items-center gap-1.5 text-xs text-muted-foreground"
              role="status"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full',
                  diagram.phase === 'ready' && 'bg-primary',
                  diagram.phase === 'loading' && 'animate-pulse bg-muted-foreground',
                  diagram.phase === 'error' && 'bg-destructive',
                )}
              />
              {diagram.phase === 'loading' && t('status.loading')}
              {diagram.phase === 'ready' && t('status.ready')}
              {diagram.phase === 'error' && t('status.error')}
            </p>
            <LanguageSwitch />
            <ThemeSwitch />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t bg-muted/40 px-4 py-2">
          <Input
            ref={fileInputRef}
            type="file"
            accept=".bpmn,.xml,text/xml"
            hidden
            aria-label={t('toolbar.openFileLabel')}
            onChange={onFileChosen}
          />
          <ToolbarGroup>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready}
              onClick={() => void diagram.newDiagram()}
            >
              <FilePlus aria-hidden="true" />
              {t('toolbar.new')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready}
              onClick={() => fileInputRef.current?.click()}
            >
              <FolderOpen aria-hidden="true" />
              {t('toolbar.open')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready}
              onClick={() => void diagram.openInvoiceSample()}
            >
              <FileText aria-hidden="true" />
              {t('toolbar.invoiceSample')}
            </Button>
          </ToolbarGroup>
          <ToolbarGroup>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready || !diagram.history.canUndo}
              onClick={diagram.undo}
            >
              <Undo2 aria-hidden="true" />
              {t('toolbar.undo')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready || !diagram.history.canRedo}
              onClick={diagram.redo}
            >
              <Redo2 aria-hidden="true" />
              {t('toolbar.redo')}
            </Button>
          </ToolbarGroup>
          <ToolbarGroup>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!ready}
              onClick={diagram.fit}
            >
              <Maximize aria-hidden="true" />
              {t('toolbar.fit')}
            </Button>
            <Button
              type="button"
              variant={diagram.isSimulation ? 'default' : 'outline'}
              size="sm"
              disabled={!ready}
              onClick={diagram.toggleSimulation}
            >
              {diagram.isSimulation ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
              {diagram.isSimulation ? t('toolbar.simulationActive') : t('toolbar.simulation')}
            </Button>
          </ToolbarGroup>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <ToolbarGroup>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!ready}
                onClick={() => void diagram.download()}
              >
                <Download aria-hidden="true" />
                {t('toolbar.download')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!ready}
                onClick={() => void diagram.downloadSvg()}
              >
                <ImageDown aria-hidden="true" />
                {t('toolbar.exportSvg')}
              </Button>
            </ToolbarGroup>
            <Button
              type="button"
              size="sm"
              disabled={!ready || diagram.validation.status === 'running'}
              onClick={() => void diagram.validate()}
            >
              <ShieldCheck aria-hidden="true" />
              {diagram.validation.status === 'running'
                ? t('toolbar.checking')
                : t('toolbar.validate')}
            </Button>
          </div>
        </div>
      </header>

      {diagram.importError && (
        <Alert variant="destructive" className="mx-4 mt-3 w-auto">
          <AlertDescription className="text-destructive">
            {text(diagram.importError)}
          </AlertDescription>
        </Alert>
      )}
      {diagram.actionError && (
        <Alert variant="destructive" className="mx-4 mt-3 w-auto">
          <AlertDescription className="text-destructive">
            {text(diagram.actionError)}
          </AlertDescription>
        </Alert>
      )}
      {diagram.warnings.length > 0 && (
        <details className="mx-4 mt-3 rounded-lg border bg-card px-3 py-2.5 text-sm">
          <summary className="cursor-pointer">
            {t('notes.summary', { count: diagram.warnings.length })}
          </summary>
          <ul className="mt-2 list-disc pl-5">
            {diagram.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </details>
      )}

      <div className="workspace min-h-0 flex-1">
        <section className="canvas-shell relative" aria-label={t('canvas.label')}>
          <div ref={containerRef} className="canvas-host" />
          {diagram.isBlank && (
            <form
              className="prompt-bar"
              onSubmit={(event) => {
                event.preventDefault()
                if (!diagram.promptDraft.trim()) return
                void diagram.generateDiagram()
              }}
            >
              <label className="prompt-label" htmlFor="diagram-prompt">
                {t('prompt.label')}
              </label>
              <Input
                id="diagram-prompt"
                className="prompt-input"
                type="text"
                value={diagram.promptDraft}
                onChange={(event) => diagram.setPromptDraft(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={!diagram.promptDraft.trim()}>
                <Sparkles aria-hidden="true" />
                {t('prompt.submit')}
              </Button>
            </form>
          )}
          {diagram.phase === 'loading' && (
            <div className="overlay">
              <p>{t('status.loading')}</p>
            </div>
          )}
          <div className="canvas-controls absolute right-4 bottom-10 z-10 flex flex-col gap-1 rounded-md border bg-card/95 p-1 shadow-md backdrop-blur">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-base leading-none"
              aria-label={t('canvas.zoomIn')}
              title={t('canvas.zoomIn')}
              onClick={diagram.zoomIn}
              disabled={!ready}
            >
              +
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-base leading-none"
              aria-label={t('canvas.zoomOut')}
              title={t('canvas.zoomOut')}
              onClick={diagram.zoomOut}
              disabled={!ready}
            >
              −
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-1.5 text-xs font-medium"
              aria-label={t('canvas.zoomFit')}
              title={t('canvas.zoomFit')}
              onClick={diagram.fit}
              disabled={!ready}
            >
              Fit
            </Button>
          </div>
          <p className="canvas-caption">{t('canvas.caption')}</p>
        </section>
        <aside className="sidebar">
          <PropertiesPanel
            element={diagram.selected}
            onRename={diagram.rename}
            onUpdateJobType={diagram.updateJobType}
            onUpdateFormId={diagram.updateFormId}
          />
          <ValidationPanel
            validation={diagram.validation}
            activeFindingId={diagram.activeFindingId}
            focusMessage={diagram.focusMessage}
            onSelectFinding={diagram.selectFinding}
          />
        </aside>
      </div>
    </div>
  )
}

function ToolbarGroup({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-1.5">{children}</div>
}
