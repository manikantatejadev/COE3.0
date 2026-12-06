import PageHeader from '../components/ui/PageHeader.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import AppearanceControls from '../components/AppearanceControls.jsx';

export default function Appearance() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal"
        title="Appearance"
        subtitle="Choose your theme and accent color. Your choice is saved to this browser and applies across the whole app."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Theme & color"
          subtitle="Available to every role"
          icon="Palette"
          className="lg:col-span-2"
        >
          <AppearanceControls />
        </SectionCard>

        <SectionCard title="Tips" icon="Lightbulb">
          <ul className="space-y-3 text-sm text-ink-600 dark:text-ink-300">
            {[
              'Pick Light, Dark or System to match your environment.',
              'Choose any accent color — headers, buttons, badges and active navigation update instantly.',
              'Your preferences are remembered on this device automatically.',
              'You can change them any time from the account menu → Appearance.',
            ].map((tip) => (
              <li key={tip} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
