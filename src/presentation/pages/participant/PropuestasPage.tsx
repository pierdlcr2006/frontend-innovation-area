import { useState } from 'react';
import { ArrowRight, Check, Circle, Save, Send } from 'lucide-react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { PageWrapper } from '@presentation/components/layout/PageWrapper';
import { Button } from '@presentation/components/ui/Button';
import { Checkbox } from '@presentation/components/ui/Checkbox';
import { FeedbackAlert } from '@presentation/components/ui/FeedbackAlert';
import { FormModalShell } from '@presentation/components/ui/FormModalShell';
import { Input } from '@presentation/components/ui/Input';
import { Modal } from '@presentation/components/ui/Modal';
import { Textarea } from '@presentation/components/ui/Textarea';
import { cn } from '@shared/utils';

const raisedAction = 'mentor-raised-action mentor-raised-action--navy normal-case tracking-normal';
const steps = ['Idea', 'Público y valor', 'Equipo', 'Validación', 'Revisión'];
const demoMembers = ['Ana García', 'Luis Torres', 'Elena Paz', 'Carlos Mendoza', 'Sofía Ruiz'];

const emptyDraft = {
  title: '',
  problem: '',
  solution: '',
  audience: '',
  value: '',
  video: '',
  teammates: [] as string[],
  submitted: false,
};

type Draft = typeof emptyDraft;
type TextField = Exclude<keyof Draft, 'teammates' | 'submitted'>;

function readDraft(key: string): Draft {
  try {
    const stored = localStorage.getItem(key);
    return stored ? { ...emptyDraft, ...JSON.parse(stored) } : emptyDraft;
  } catch {
    return emptyDraft;
  }
}

function hasVideoLink(value: string) {
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function PropuestasPage() {
  const user = useAuthStore((state) => state.session?.user);
  return <ProposalWizard key={user?.id} userId={user?.id ?? 'demo'} author={user?.fullName ?? 'Estudiante'} />;
}

function ProposalWizard({ userId, author }: { userId: string; author: string }) {
  const key = `cdi-proposal-draft:${userId}`;
  const [draft, setDraft] = useState(() => readDraft(key));
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState('');
  const [confirmation, setConfirmation] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string }>();
  const members = [author, ...draft.teammates];
  const missing = Math.max(0, 3 - members.length);
  const checks = [
    { ok: Boolean(draft.title.trim() && draft.problem.trim() && draft.solution.trim()), text: 'Nombre, problema y solución.' },
    { ok: Boolean(draft.audience.trim() && draft.value.trim()), text: 'Público objetivo y propuesta de valor.' },
    { ok: !missing, text: missing ? `Faltan ${missing} ${missing === 1 ? 'integrante' : 'integrantes'}.` : 'Mínimo de tres integrantes completo.' },
    { ok: hasVideoLink(draft.video), text: 'Enlace del video de presentación.' },
  ];
  const ready = checks.every(({ ok }) => ok);
  const candidates = query.trim() ? demoMembers.filter((name) =>
    name.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')) && !members.includes(name)) : [];

  function update(field: TextField, value: string) {
    setFeedback(undefined);
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function persist(next: Draft, message: string) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setDraft(next);
      setFeedback({ type: 'success', message });
      return true;
    } catch {
      setFeedback({ type: 'error', message: 'No se pudo guardar en este navegador.' });
      return false;
    }
  }

  const textArea = (label: string, field: TextField) =>
    <Textarea label={label} aria-label={label} value={draft[field]} rows={3} onChange={(event) => update(field, event.target.value)} />;

  return (
    <div className="flex min-h-full flex-col bg-[var(--surface-base)]">
      <PageWrapper className="flex flex-1 flex-col [&>.content-section]:flex-1" animateEntrance={false} breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Nueva propuesta', active: true }]}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Nueva propuesta</h1>
            {draft.title.trim() && <p className="mt-1 break-words font-semibold text-[var(--text-secondary)]">{draft.title}</p>}
          </div>
          {!draft.submitted && <Button type="button" variant="navy" size="sm" className={raisedAction}
            onClick={() => persist(draft, 'Borrador guardado en este navegador.')}><Save size={16} aria-hidden="true" /> Guardar borrador</Button>}
        </div>
        {feedback && <FeedbackAlert type={feedback.type} message={feedback.message} />}
        {draft.submitted ? (
          <div className="space-y-3 border-t border-[var(--border-default)] pt-5">
            <h2 className="text-xl font-bold">Revisión de prueba completada</h2>
            <p className="text-sm text-[var(--text-secondary)]">La propuesta quedó registrada en este navegador.</p>
            <Button type="button" variant="outlined" onClick={() => persist({ ...draft, submitted: false }, 'Borrador reabierto.')}>Volver al borrador</Button>
          </div>
        ) : (
          <>
            <nav aria-label="Pasos de la propuesta" className="border-b border-[var(--border-default)] pb-4">
              <ol className="flex flex-wrap gap-2 sm:gap-3 lg:flex-nowrap">
                {steps.map((label, index) => (
                  <li key={label} className="flex items-center gap-3 lg:flex-1 lg:last:flex-none">
                    <Button type="button" variant="ghost" size="sm" aria-current={step === index ? 'step' : undefined}
                      className={cn('gap-2 px-2 normal-case tracking-normal', step === index && 'bg-[var(--surface-subtle)] text-[var(--text-primary)]')}
                      onClick={() => setStep(index)}>
                      <span className={cn('grid size-6 place-items-center rounded-full border border-[var(--border-default)]',
                        step === index && 'bg-[var(--color-brand-600)] text-[var(--text-inverse)]')}>
                        {checks[index]?.ok && step !== index ? <Check size={14} aria-hidden="true" /> : index + 1}
                      </span>{label}
                    </Button>
                    {index < steps.length - 1 && <span className="hidden h-px flex-1 bg-[var(--border-default)] lg:block" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
              <section aria-labelledby="proposal-step-heading" className="min-w-0 space-y-4">
                <h2 id="proposal-step-heading" className="text-xl font-bold">{step === 2 ? 'Equipo de trabajo' : steps[step]}</h2>
                {step === 0 && <>
                  <Input label="Nombre de la propuesta" aria-label="Nombre de la propuesta" value={draft.title}
                    onChange={(event) => update('title', event.target.value)} />
                  {textArea('Problema', 'problem')}
                  {textArea('Solución', 'solution')}
                </>}
                {step === 1 && <>{textArea('Público objetivo', 'audience')}{textArea('Propuesta de valor', 'value')}</>}
                {step === 2 && <>
                  <p className="text-sm text-[var(--text-secondary)]">Agrega al menos tres integrantes, incluyéndote. En esta vista se usan integrantes de prueba.</p>
                  <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-default)]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-linear-to-b from-[var(--color-brand-800)] via-[var(--color-brand-500)] to-[var(--color-brand-600)] text-[var(--text-inverse)] shadow-[inset_0_1px_0_var(--color-brand-400)]"><tr><th scope="col" className="p-3">Integrante</th><th scope="col" className="p-3">Rol</th><th scope="col" className="p-3">Acción</th></tr></thead>
                      <tbody className="divide-y divide-[var(--border-default)]">{members.map((name, index) => (
                        <tr key={name}><th scope="row" className="p-3 font-semibold">{name}</th>
                          <td className="p-3">{index === 0 ? 'Responsable' : 'Coautor'}</td>
                          <td className="p-2">{index > 0 && <Button type="button" variant="ghost" size="sm" className="normal-case tracking-normal"
                            aria-label={`Quitar a ${name}`} onClick={() => setDraft({ ...draft, teammates: draft.teammates.filter((member) => member !== name) })}>Quitar</Button>}</td></tr>
                      ))}</tbody>
                    </table>
                  </div>
                  <Input label="Buscar integrante de prueba" aria-label="Buscar integrante de prueba" type="search" value={query}
                    onChange={(event) => setQuery(event.target.value)} />
                  {query.trim() && (candidates.length ? <ul className="divide-y divide-[var(--border-default)]">
                    {candidates.map((name) => <li key={name} className="flex justify-between items-center gap-2 py-1">
                      <span className="text-sm">{name}</span><Button type="button" size="sm" variant="outlined" className="normal-case tracking-normal"
                        onClick={() => { setDraft({ ...draft, teammates: [...draft.teammates, name] }); setQuery(''); }}>Agregar</Button>
                    </li>)}
                  </ul> : <p className="text-sm text-[var(--text-muted)]">No se encontraron integrantes disponibles.</p>)}
                </>}
                {step === 3 && <Input type="url" label="Enlace del video de presentación" aria-label="Enlace del video de presentación" value={draft.video}
                  placeholder="https://" onChange={(event) => update('video', event.target.value)} />}
                {step === 4 && <>
                  {!ready && <p className="text-sm text-[var(--text-secondary)]">Completa los requisitos pendientes antes de confirmar la revisión.</p>}
                  <dl className="space-y-3 text-sm">
                    {([['Problema', draft.problem], ['Solución', draft.solution], ['Público objetivo', draft.audience], ['Propuesta de valor', draft.value]]).map(([label, value]) => (
                      <div key={label}><dt className="font-bold">{label}</dt><dd className="whitespace-pre-wrap break-words text-[var(--text-secondary)]">{value.trim() || 'Pendiente'}</dd></div>
                    ))}
                  </dl>
                  {ready && <p className="text-sm text-[var(--text-muted)]">La confirmación registra una revisión de prueba en este navegador.</p>}
                </>}
              </section>
              <aside className="border-t border-[var(--border-default)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <h2 className="text-lg font-bold">Requisitos de envío</h2>
                <ul className="mt-4 space-y-4">
                  {checks.map(({ ok, text }, index) => <li key={steps[index]} className="flex gap-2 text-sm">
                    {ok ? <Check size={18} aria-label="Completo" className="shrink-0 text-[var(--color-success)]" /> : <Circle size={18} aria-label="Pendiente" className="shrink-0 text-[var(--text-muted)]" />}
                    <div><p className="font-semibold">{steps[index]}</p><p className="text-[var(--text-secondary)]">{text}</p></div>
                  </li>)}
                </ul>
              </aside>
            </div>
            <div className="mt-auto flex justify-end border-t border-[var(--border-default)] pt-4">
              {step < steps.length - 1 ? <Button type="button" variant="navy" className={raisedAction} onClick={() => setStep(step + 1)}>
                Continuar <ArrowRight size={16} aria-hidden="true" />
              </Button> : <Button type="button" variant="navy" disabled={!ready} className={raisedAction}
                onClick={() => { setAccepted(false); setConfirmation(true); }}><Send size={16} aria-hidden="true" /> Confirmar revisión de prueba</Button>}
            </div>
          </>
        )}
        <Modal open={confirmation} onOpenChange={setConfirmation}>
          <FormModalShell title="Confirmar revisión de prueba" description="La confirmación se guarda en este navegador."
            className="max-w-lg" footer={<Button type="button" variant="navy" disabled={!accepted || !ready}
              onClick={() => { if (persist({ ...draft, submitted: true }, 'Revisión de prueba guardada.')) setConfirmation(false); }}>Confirmar</Button>}>
            <label className="flex items-center gap-3 text-sm"><Checkbox checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /> Declaro que la propuesta es original.</label>
          </FormModalShell>
        </Modal>
      </PageWrapper>
    </div>
  );
}
