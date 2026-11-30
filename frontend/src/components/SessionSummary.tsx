
"use client";

type Props = {
  attempted: number;
  totalQuestions: number;
  identifiedConcepts: number;
  totalConcepts: number;
  missedConcepts: string[];
  onRestart: () => void;
};

export default function SessionSummary({
  attempted,
  totalQuestions,
  identifiedConcepts,
  totalConcepts,
  missedConcepts,
  onRestart,
}: Props) {
  const score =
    totalConcepts > 0
      ? Math.round((identifiedConcepts / totalConcepts) * 100)
      : 0;

  return (
    <section className="session-summary">
      <p>VIVA BOL · SESSION COMPLETE</p>
      <h2>Your practice summary</h2>

      <h3>{score}%</h3>
      <p>Key concepts identified</p>

      <p>
        Questions attempted: {attempted} / {totalQuestions}
      </p>
      <p>
        Concepts identified: {identifiedConcepts} / {totalConcepts}
      </p>

      <h3>Worth revisiting</h3>
      {missedConcepts.length > 0 ? (
        <ul>
          {missedConcepts.map((concept) => (
            <li key={concept}>{concept}</li>
          ))}
        </ul>
      ) : (
        <p>Great work! No missed concepts recorded.</p>
      )}

      <button type="button" onClick={onRestart}>
        Practise again
      </button>
    </section>
  );
}
