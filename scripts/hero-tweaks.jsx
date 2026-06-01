/* Tweaks del Inicio — variante de Hero + color de acento */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "hero": "a",
  "accent": "#0066CC"
}/*EDITMODE-END*/;

function HomeTweaks() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    document.body.setAttribute('data-hero', t.hero);
  }, [t.hero]);

  React.useEffect(() => {
    document.documentElement.style.setProperty('--electric', t.accent);
    // derivar un tono claro para hover
    document.documentElement.style.setProperty('--electric-2', t.accent);
  }, [t.accent]);

  return (
    <TweaksPanel title="Tweaks · Inicio">
      <TweakSection label="Variante de Hero" />
      <TweakRadio
        label="Diseño"
        value={t.hero}
        options={[
          { value: 'a', label: 'Dividido' },
          { value: 'b', label: 'Inmersivo' },
          { value: 'c', label: 'Editorial' },
        ]}
        onChange={(v) => setTweak('hero', v)} />
      <TweakSection label="Color de acento" />
      <TweakColor
        label="Azul"
        value={t.accent}
        options={['#0066CC', '#1A14E6', '#0A2E52', '#0E7CC4']}
        onChange={(v) => setTweak('accent', v)} />
    </TweaksPanel>
  );
}

(function mount() {
  const root = document.getElementById('tweaks-root');
  if (root && window.ReactDOM && window.useTweaks) {
    ReactDOM.createRoot(root).render(<HomeTweaks />);
  }
})();
