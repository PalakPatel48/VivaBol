"use client";

import { useEffect, useRef, useState } from "react";
import AudioRecorder from "@/components/AudioRecorder";
import SessionSummary from "@/components/SessionSummary";


type Language = "English" | "Hindi" | "Gujarati";
type Subject = "Machine Learning" | "Artificial Intelligence" | "Cybersecurity";
type PracticePhase =
  | "idle"
  | "loading"
  | "answering"
  | "submitting"
  | "feedback"
  | "summary"
  | "unavailable"
  | "error";

type Question = {
  id: string;
  subject: string;
  topic: string;
  question: string;
  difficulty: string;
};

type Evaluation = {
  score: number;
  matched_concepts: string[];
  missing_concepts: string[];
  feedback: string;
};

type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
};

const languages: { name: Language; native: string; note: string }[] = [
  { name: "English", native: "English", note: "Think out loud" },
  { name: "Hindi", native: "हिंदी", note: "अपनी भाषा में सोचें" },
  { name: "Gujarati", native: "ગુજરાતી", note: "તમારી ભાષામાં વિચારો" },
];

const subjects: {
  name: Subject;
  eyebrow: string;
  description: string;
  mark: "ml" | "ai" | "cyber";
}[] = [
  {
    name: "Machine Learning",
    eyebrow: "01",
    description: "Models, data & the patterns between them",
    mark: "ml",
  },
  {
    name: "Artificial Intelligence",
    eyebrow: "02",
    description: "Reasoning, agents & intelligent systems",
    mark: "ai",
  },
  {
    name: "Cybersecurity",
    eyebrow: "03",
    description: "Threats, trust & safer systems",
    mark: "cyber",
  },
];

const capabilities = [
  {
    number: "01",
    title: "Learn in your language",
    description:
      "Choose English, हिंदी or ગુજરાતી. Your ideas need no translation to belong here.",
    tone: "lavender",
    icon: "Aa",
  },
  {
    number: "02",
    title: "Understand what counts",
    description:
      "Feedback is grounded in the key concepts behind each question, not just how much you say.",
    tone: "sage",
    icon: "◎",
  },
  {
    number: "03",
    title: "Practise the follow-up",
    description:
      "Work through real viva-style questions, one clear explanation at a time.",
    tone: "peach",
    icon: "↗",
  },
  {
    number: "04",
    title: "Find the missing pieces",
    description:
      "See which ideas your answer covered and which concepts may need another look.",
    tone: "teal",
    icon: "⌕",
  },
  {
    number: "05",
    title: "Leave with a next step",
    description:
      "Get specific feedback after an answer, so you know what to revisit next.",
    tone: "cream",
    icon: "→",
  },
];

function SubjectIcon({ mark }: { mark: "ml" | "ai" | "cyber" }) {
  if (mark === "ml") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="7" cy="8" r="2.4" />
        <circle cx="25" cy="8" r="2.4" />
        <circle cx="16" cy="24" r="2.4" />
        <path d="m9.2 9.2 5.2 12.5M22.8 9.2l-5.2 12.5M9.6 8h12.8" />
      </svg>
    );
  }

  if (mark === "ai") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 4.5 18.8 13l8.7 3-8.7 3-2.8 8.5L13.2 19l-8.7-3 8.7-3L16 4.5Z" />
        <path d="m25.5 4 .9 2.6L29 7.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="6.5" y="13.5" width="19" height="14" rx="3" />
      <path d="M11 13.5V10a5 5 0 0 1 10 0v3.5M16 19v3" />
    </svg>
  );
}

function Wordmark() {
  return (
    <a className="wordmark" href="#top" aria-label="Viva Bol home">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span>viva bol</span>
    </a>
  );
}

function friendlyError(response: Response, detail: unknown) {
  if (
    typeof detail === "object" &&
    detail !== null &&
    "detail" in detail &&
    typeof detail.detail === "string"
  ) {
    return detail.detail;
  }

  return `Something went wrong (${response.status}). Please try again.`;
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("English");
  const [subject, setSubject] = useState<Subject>("Machine Learning");
  const [phase, setPhase] = useState<PracticePhase>("idle");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [sessionEvaluations, setSessionEvaluations] = useState<Evaluation[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const practiceRef = useRef<HTMLElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const currentQuestion = questions[questionIndex];

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  useEffect(() => {
    if (
      phase === "answering" ||
      phase === "feedback" ||
      phase === "unavailable" ||
      phase === "error"
    ) {
      practiceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [phase]);

  async function startPractice() {
    setPhase("loading");
    setErrorMessage("");
    setEvaluation(null);
    setSessionEvaluations([]);
    setAnswer("");
    setVoiceMessage("");

    try {
      const response = await fetch("/api/questions", { cache: "no-store" });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(friendlyError(response, payload));
      }

      if (!Array.isArray(payload)) {
        throw new Error("The question service returned an unexpected response.");
      }

      const matchingQuestions = (payload as Question[]).filter(
        (question) => question.subject === subject,
      );

      if (matchingQuestions.length === 0) {
        setQuestions([]);
        setPhase("unavailable");
        return;
      }

      setQuestions(matchingQuestions);
      setQuestionIndex(0);
      setPhase("answering");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn’t connect to the practice service. Please try again.",
      );
      setPhase("error");
    }
  }

  async function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentQuestion || !answer.trim()) return;

    setPhase("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/submit-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: currentQuestion.id,
          answer: answer.trim(),
        }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(friendlyError(response, payload));
      }

      const result = payload as Evaluation;
      setEvaluation(result);
      setSessionEvaluations((previous) => {
         const updated = [...previous];
         updated[questionIndex] = result;
        return updated;
        });
      setPhase("feedback");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn’t evaluate that answer. Please try again.",
      );
      setPhase("error");
    }
  }

  function startVoiceInput() {
    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceMessage(
        "Voice input isn’t available in this browser. You can still type your answer.",
      );
      return;
    }

    recognitionRef.current?.stop();
    const recognition = new Recognition();
    recognition.lang =
      language === "Hindi" ? "hi-IN" : language === "Gujarati" ? "gu-IN" : "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;
    
    recognition.onresult = (event) => {
  const transcript = Array.from(event.results)
    .slice(event.resultIndex)
    .map((result) => result[0]?.transcript ?? "")
    .filter(Boolean)
    .join(" ")
    .trim();

  if (transcript) {
    setAnswer((previous) =>
      previous ? `${previous.trimEnd()} ${transcript}` : transcript,
    );
  }
};
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setVoiceMessage("");

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceMessage("Voice input couldn’t start. Please type your answer instead.");
    }
  }

  function stopVoiceInput() {
    recognitionRef.current?.stop();
    setIsListening(false);
  }

  function moveToNextQuestion() {
    if (questionIndex + 1 >= questions.length) {
      setPhase("summary");
      setEvaluation(null);
      setAnswer("");
      return;
    }

    setQuestionIndex((index) => index + 1);
    setEvaluation(null);
    setAnswer("");
    setVoiceMessage("");
    setPhase("answering");
  }

  return (
    <main id="top">
      <header className="site-header">
        <nav className="nav-shell" aria-label="Main navigation">
          <Wordmark />
          <div className="nav-links">
            <a href="#approach">Our approach</a>
            <a href="#how-it-works">How it works</a>
          </div>
          <a className="nav-cta" href="#practice">
            Start practising <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section className="hero page-shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            A more human kind of technical practice
          </p>
          <h1 id="hero-title">
            Your ideas deserve to be heard <em>in your language.</em>
          </h1>
          <p className="hero-description">
            Build the confidence to explain what you know. Practise technical
            viva questions in English, हिंदी or ગુજરાતી — and let the right
            words be your own.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#practice">
              Find your starting point <span aria-hidden="true">↓</span>
            </a>
            <a className="text-link" href="#how-it-works">
              See how it works <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-note">
            <span className="note-sparkle" aria-hidden="true">✳</span>
            <span>Code-mixed explanations welcome. Technical terms can stay technical.</span>
          </div>
        </div>

        <div className="hero-art" aria-label="Practice in English, Hindi or Gujarati">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="language-note note-english">
            <span className="language-note-icon">A</span>
            <span><strong>English</strong><small>Think it through</small></span>
          </div>
          <div className="language-note note-hindi">
            <span className="language-note-icon devanagari">अ</span>
            <span><strong>हिंदी</strong><small>अपने शब्दों में</small></span>
          </div>
          <div className="language-note note-gujarati">
            <span className="language-note-icon gujarati">અ</span>
            <span><strong>ગુજરાતી</strong><small>તમારી રીતે સમજાવો</small></span>
          </div>
          <div className="voice-card">
            <div className="voice-card-top">
              <span className="voice-dot" />
              <span>YOUR WAY OF EXPLAINING</span>
              <span className="voice-card-menu" aria-hidden="true">•••</span>
            </div>
            <div className="sound-wave" aria-hidden="true">
              {[15, 24, 36, 22, 46, 31, 54, 28, 42, 19, 34, 48, 25, 39, 18, 30, 45, 22, 35, 14].map(
                (height, index) => (
                  <span key={index} style={{ height: `${height}px` }} />
                ),
              )}
            </div>
            <div className="voice-card-bottom">
              <span className="play-mark" aria-hidden="true">Ⅱ</span>
              <span>One question. Your own words.</span>
              <span className="voice-duration">∞</span>
            </div>
          </div>
          <div className="art-caption">
            <span className="caption-line" />
            <span>Meaning matters more than perfect phrasing.</span>
          </div>
          <span className="art-stamp" aria-hidden="true">વિચારો<br />બોલો<br />વધો</span>
        </div>
      </section>

      <section className="practice-section page-shell" id="practice" aria-labelledby="practice-title">
        <div className="section-heading practice-heading">
          <div>
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="practice-title">Let’s make this yours.</h2>
            <p className="section-intro">
              Choose a language and a subject. We’ll take it one question at a time.
            </p>
          </div>
          <span className="step-count"><span>01</span> / 02</span>
        </div>

        <div className="practice-card">
          <fieldset className="choice-group">
            <legend>
              <span className="choice-index">01</span>
              <span>Choose your language</span>
              <span className="legend-hint">You can answer naturally</span>
            </legend>
            <div className="language-options" role="radiogroup" aria-label="Practice language">
              {languages.map((option) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={language === option.name}
                  key={option.name}
                  className={`language-option ${language === option.name ? "is-selected" : ""}`}
                  onClick={() => setLanguage(option.name)}
                >
                  <span className={`language-native ${option.name.toLowerCase()}`}>{option.native}</span>
                  <span className="language-option-meta">
                    <strong>{option.name}</strong>
                    <small>{option.note}</small>
                  </span>
                  <span className="radio-indicator" aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="choice-group subject-group">
            <legend>
              <span className="choice-index">02</span>
              <span>Pick a subject</span>
              <span className="legend-hint">Start with what you’re studying</span>
            </legend>
            <div className="subject-options" role="radiogroup" aria-label="Practice subject">
              {subjects.map((option) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={subject === option.name}
                  key={option.name}
                  className={`subject-option ${subject === option.name ? "is-selected" : ""}`}
                  onClick={() => setSubject(option.name)}
                >
                  <span className={`subject-icon ${option.mark}`}>
                    <SubjectIcon mark={option.mark} />
                  </span>
                  <span className="subject-copy">
                    <span className="subject-eyebrow">SUBJECT {option.eyebrow}</span>
                    <strong>{option.name}</strong>
                    <small>{option.description}</small>
                  </span>
                  <span className="subject-check" aria-hidden="true">✓</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="start-row">
            <div className="start-assurance">
              <span className="assurance-icon" aria-hidden="true">↗</span>
              <span>
                <strong>A little practice goes a long way.</strong>
                <small>No pressure. Just progress, at your pace.</small>
              </span>
            </div>
            <button
              type="button"
              className="button button-primary start-button"
              onClick={startPractice}
              disabled={phase === "loading" || phase === "submitting"}
            >
              {phase === "loading" ? "Finding a question…" : "Start viva practice"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="backend-disclosure">
            Practice questions currently come from the English Machine Learning question set.
            Hindi and Gujarati selection is saved for your session, but multilingual question
            translation and evaluation are not yet available.
          </p>

          {phase !== "idle" && phase !== "loading" && (
            <section
              className="session-panel"
              ref={practiceRef}
              tabIndex={-1}
              aria-live="polite"
              aria-labelledby="session-title"
            >
              {phase === "unavailable" && (
                <>
                  <div className="session-status-icon" aria-hidden="true">↗</div>
                  <p className="eyebrow">COMING INTO FOCUS</p>
                  <h3 id="session-title">{subject} questions aren’t available yet.</h3>
                  <p>
                    The connected question service doesn’t currently have questions for this subject.
                    Your selection is saved — choose Machine Learning to try the live practice flow.
                  </p>
                  <button
                    className="text-link session-back"
                    type="button"
                    onClick={() => {
                      setSubject("Machine Learning");
                      setPhase("idle");
                    }}
                  >
                    Choose Machine Learning <span aria-hidden="true">→</span>
                  </button>
                </>
              )}
              
              {phase === "summary" && (
                 <SessionSummary
                   attempted={sessionEvaluations.length}
                   totalQuestions={questions.length}
                   identifiedConcepts={sessionEvaluations.reduce(
                       (total, item) => total + item.matched_concepts.length,
                       0
                    )}
                 totalConcepts={sessionEvaluations.reduce(
                     (total, item) =>
                        total + item.matched_concepts.length + item.missing_concepts.length,
                      0
                    )}
                   missedConcepts={Array.from(
                     new Set(sessionEvaluations.flatMap((item) => item.missing_concepts))
                   )}
              onRestart={() => {
                 setSessionEvaluations([]);
                 setEvaluation(null);
                 setAnswer("");
                 setQuestionIndex(0);
                 startPractice();
                  }}
                />
       )}
              {phase === "error" && (
                <>
                  <div className="session-status-icon error-icon" aria-hidden="true">!</div>
                  <p className="eyebrow">LET’S TRY THAT AGAIN</p>
                  <h3 id="session-title">We couldn’t reach your practice session.</h3>
                  <p>{errorMessage}</p>
                  <button className="button button-primary retry-button" type="button" onClick={startPractice}>
                    Try again <span aria-hidden="true">→</span>
                  </button>
                </>
              )}

              {(phase === "answering" || phase === "submitting" || phase === "feedback") && currentQuestion && (
                <>
                  <div className="session-header">
                    <div>
                      <p className="eyebrow">
                        {currentQuestion.subject.toUpperCase()} · {currentQuestion.topic.toUpperCase()}
                      </p>
                      <h3 id="session-title">Take a moment. Gather your thoughts.</h3>
                    </div>
                    <span className="question-count">
                      {String(questionIndex + 1).padStart(2, "0")} <span>/</span>{" "}
                      {String(questions.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="question-prompt">
                    <span className="question-label">YOUR QUESTION</span>
                    <p>{currentQuestion.question}</p>
                    <span className="difficulty-label">{currentQuestion.difficulty} · Take it at your pace</span>
                  </div>
                  {phase === "feedback" && evaluation ? (
                    <div className="feedback-panel">
                      <div className="feedback-score">
                        <span className="feedback-score-value">{evaluation.score}%</span>
                        <span>key concepts identified</span>
                      </div>
                      <p className="feedback-message">{evaluation.feedback}</p>
                      {evaluation.matched_concepts.length > 0 && (
                        <div className="concept-list">
                          <span className="concept-label">You covered</span>
                          {evaluation.matched_concepts.map((concept) => (
                            <span className="concept-chip covered" key={concept}>{concept}</span>
                          ))}
                        </div>
                      )}
                      {evaluation.missing_concepts.length > 0 && (
                        <div className="concept-list">
                          <span className="concept-label">Worth revisiting</span>
                          {evaluation.missing_concepts.map((concept) => (
                            <span className="concept-chip revisit" key={concept}>{concept}</span>
                          ))}
                        </div>
                      )}
                      <p className="evaluation-disclosure">
                        This feedback checks for English key-concept phrases. It does not yet
                        evaluate Gujarati, Hindi or code-mixed meaning.
                      </p>
                      <button className="button button-primary next-question-button" type="button" onClick={moveToNextQuestion}>
                        {questionIndex + 1 >= questions.length ? "Finish practice" : "Next question"}
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  ) : (
                    <form className="answer-form" onSubmit={submitAnswer}>
                      <label htmlFor="answer">Your explanation</label>
                      <p className="answer-help">
                        Speak or type naturally. English technical terms are welcome in any explanation.
                      </p>
                      <textarea
                        id="answer"
                        value={answer}
                        onChange={(event) => setAnswer(event.target.value)}
                        placeholder="Start with what you understand…"
                        rows={5}
                        disabled={phase === "submitting"}
                      />
                      <div className="answer-tools">
                        <div className="voice-controls">
                          <button
                            type="button"
                            className={`voice-input-button ${isListening ? "is-listening" : ""}`}
                            onClick={isListening ? stopVoiceInput : startVoiceInput}
                            aria-pressed={isListening}
                          >
                            <span aria-hidden="true">{isListening ? "■" : "●"}</span>
                            {isListening ? "Stop speaking" : "Speak your answer"}
                          </button>
                          {voiceMessage && <span className="voice-message" role="status">{voiceMessage}</span>}
                        </div>

                        <AudioRecorder
                          language={language}
                          onTranscript={(text) =>
                            setAnswer((previous) =>
                              previous
                                 ? `${previous.trimEnd()} ${text}` 
                                 : text
                            )
                         }
                      />
                        
                        <button
                          className="button button-primary submit-button"
                          type="submit"
                          disabled={!answer.trim() || phase === "submitting"}
                        >
                          {phase === "submitting" ? "Looking for key ideas…" : "See my feedback"}
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                      {errorMessage && <p className="inline-error" role="alert">{errorMessage}</p>}
                    </form>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </section>

      <section className="capabilities-section page-shell" id="approach" aria-labelledby="capabilities-title">
        <div className="section-heading capabilities-heading">
          <div>
            <p className="eyebrow">A BETTER WAY TO PREPARE</p>
            <h2 id="capabilities-title">Less memorising.<br /><em>More understanding.</em></h2>
          </div>
          <p className="section-intro">
            A thoughtful practice space for the moment when knowing a concept
            and explaining it are two different things.
          </p>
        </div>
        <div className="capability-grid">
          {capabilities.map((capability) => (
            <article className={`capability-card tone-${capability.tone}`} key={capability.number}>
              <div className="capability-card-top">
                <span className="capability-number">{capability.number}</span>
                <span className="capability-icon" aria-hidden="true">{capability.icon}</span>
              </div>
              <h3>{capability.title}</h3>
              <p>{capability.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="how-shell page-shell">
          <div className="how-heading">
            <p className="eyebrow">A SMALL, USEFUL RITUAL</p>
            <h2 id="how-title">From “I know this”<br />to <em>“I can explain this.”</em></h2>
            <p>
              Viva Bol makes space to find your words, notice what you know,
              and see what to explore next.
            </p>
            <a className="text-link" href="#practice">
              Choose your first question <span aria-hidden="true">↗</span>
            </a>
          </div>
          <ol className="how-steps">
            <li>
              <span className="how-step-number">01</span>
              <div><h3>Choose how you think</h3><p>Pick your language and a technical subject to begin.</p></div>
              <span className="how-step-arrow" aria-hidden="true">↗</span>
            </li>
            <li>
              <span className="how-step-number">02</span>
              <div><h3>Explain it your way</h3><p>Answer a viva question by voice or text, at your own pace.</p></div>
              <span className="how-step-arrow" aria-hidden="true">↗</span>
            </li>
            <li>
              <span className="how-step-number">03</span>
              <div><h3>See what’s taking shape</h3><p>Review the key ideas you covered and the ones to revisit.</p></div>
              <span className="how-step-arrow" aria-hidden="true">↗</span>
            </li>
          </ol>
        </div>
        <div className="how-bottom-note page-shell">
          <span className="note-sparkle" aria-hidden="true">✳</span>
          <span>Multilingual practice is a journey. We’ll be clear about what works today — and what we’re still building.</span>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-shell page-shell">
          <div className="footer-main">
            <div>
              <Wordmark />
              <p>Your knowledge. Your language.<br />Your confidence.</p>
            </div>
            <div className="footer-links">
              <a href="#approach">Our approach</a>
              <a href="#how-it-works">How it works</a>
              <a href="#practice">Start practising</a>
            </div>
            <div className="footer-script" lang="gu">બોલો<br />તમારી રીતે.</div>
          </div>
          <div className="footer-legal">
            <span>Made for curious minds.</span>
            <span>Viva Bol <span aria-hidden="true">·</span> Learn, practise, grow.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
