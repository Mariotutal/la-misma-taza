import { noteKeys, notes, type Note } from "@/lib/tasting";

const examples: Record<Note, string> = {
  cacao: "Cacao en polvo y chocolate amargo son ejemplos de esta ficha.",
  naranja: "Mandarina, limón y toronja caben en Cítricos.",
  frutal: "Fresa, manzana y durazno son ejemplos de Otras frutas.",
  caramelo: "Pensá en el aroma del azúcar cuando empieza a caramelizarse.",
  flores: "Jazmín, rosa y manzanilla son ejemplos de la familia floral.",
  nuez: "Puede recordar a nuez, almendra o avellana.",
  miel: "Pensá en el aroma al abrir un frasco de miel.",
  tostado: "Puede recordar al pan tostado, a cereales tostados o a la malta.",
};

function NoteExamples({ items }: { items: readonly Note[] }) {
  return (
    <dl className="note-examples">
      {items.map((note) => (
        <div key={note} data-note={note}>
          <dt>{notes[note]}</dt>
          <dd>{examples[note]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function NoteGuide({ picks }: { picks: readonly Note[] }) {
  const featured: readonly Note[] = picks.length ? picks : ["naranja", "flores"];
  return (
    <section className="note-guide content-width" aria-labelledby="note-guide-title">
      <h2 id="note-guide-title">{picks.length ? "Lo que recuerdan tus fichas" : "Aprendé las fichas"}</h2>
      <NoteExamples items={featured} />
      <details className="unvoted">
        <summary>Ver las demás fichas</summary>
        <NoteExamples items={noteKeys.filter((note) => !featured.includes(note))} />
      </details>
    </section>
  );
}
