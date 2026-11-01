import { useState } from "react";
import {
  ArrowBackRounded, ArrowForwardRounded, CheckCircleRounded,
  LockOutlined, ShieldOutlined, FactCheckOutlined, ReplayRounded,
  EmojiEventsOutlined, CheckRounded
} from "@mui/icons-material";
import "./LevelExam.css";

export default function LevelExam({ level, questions, onBack, onSubmitExam, onNextLevel, nextLevel }) {
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const total = questions.length;
  const current = questions[index];
  const answered = questions.filter(q => answers[q.id] !== undefined).length;
  const progress = total ? Math.round((answered / total) * 100) : 0;
  const letters = ["A", "B", "C", "D"];

  function selectAnswer(answer) {
    if (result) return;
    setAnswers(prev => ({ ...prev, [current.id]: answer }));
  }

  async function submit() {
    if (answered !== total || !total || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const saved = await onSubmitExam(answers);
      setResult({ correct: saved.correct, score: saved.score, passed: saved.passed, review: saved.review });
      setReviewIndex(0);
      window.scrollTo?.({ top: 0, behavior: "smooth" });
    } catch (e) { setSubmitError(e.message); }
    finally { setSubmitting(false); }
  }

  function restart() {
    setIndex(0);
    setAnswers({});
    setResult(null);
    setReviewIndex(0);
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  }

  if (!total) return <div className="lx-root"><p>No questions available for this level.</p><button type="button" onClick={onBack}>Back to modules</button></div>;

  return (
    <main className="lx-root">
      <div className="lx-topline">
        <button type="button" className="lx-back" onClick={onBack}>
          <ArrowBackRounded fontSize="small"/> Back to modules
        </button>
        <span className="lx-topline-mark"><ShieldOutlined fontSize="small"/> SECURITY AWARENESS ACADEMY</span>
      </div>

      <header className="lx-hero">
        <div className="lx-hero-copy">
          <span className="lx-eyebrow"><span className="lx-eyebrow-dot"/> LEVEL {level.number} · CERTIFICATION ASSESSMENT</span>
          <h1>{level.name} <span>Knowledge Assessment</span></h1>
          <p>Apply cybersecurity knowledge to realistic decisions. Complete every question to receive your performance report.</p>
          <div className="lx-hero-tags">
            <span><FactCheckOutlined fontSize="small"/> {total} QUESTIONS</span>
            <span><CheckCircleRounded fontSize="small"/> {level.pass}% TO PASS</span>
            <span><LockOutlined fontSize="small"/> LEVEL {level.number}</span>
          </div>
        </div>
        <div className="lx-hero-emblem" aria-hidden="true"><ShieldOutlined/></div>
      </header>

      {submitError && <p role="alert" style={{color:"#b91c1c", padding:12}}>{submitError}</p>}
      {result ? (
        <div className="lx-results">
          <section className="lx-result-summary">
            <div className="lx-result-icon"><EmojiEventsOutlined/></div>
            <span className="lx-section-tag">ASSESSMENT COMPLETED</span>
            <h2>{result.passed ? "Excellent work! Level passed." : "Assessment completed. Keep learning."}</h2>
            <p>{result.passed ? "You've met the passing requirement for this level." : "Review the explanations below, then try again when you're ready."}</p>
            <div className="lx-result-metrics">
              <div className="lx-result-score"><strong>{result.score}%</strong><span className={result.passed ? "lx-status-pass" : "lx-status-retry"}>{result.passed ? "PASSED" : "NOT PASSED"}</span></div>
              <div className="lx-result-stat"><b>{result.correct} / {total}</b><span>Correct answers</span></div>
              <div className="lx-result-stat"><b>{level.pass}%</b><span>Passing threshold</span></div>
            </div>
            <div className="lx-actions lx-results-actions">
              {!result.passed && <button className="lx-btn lx-btn-primary" type="button" onClick={restart}><ReplayRounded fontSize="small"/> Retake assessment</button>}
              {result.passed && nextLevel && <button className="lx-btn lx-btn-primary" type="button" onClick={onNextLevel}>Explore {nextLevel.name}<ArrowForwardRounded fontSize="small"/></button>}
              <button className="lx-btn lx-btn-ghost" type="button" onClick={onBack}>Back to modules</button>
            </div>
          </section>
          <section className="lx-review">
            <div className="lx-review-head"><div><span className="lx-section-tag">ANSWER REVIEW</span><h2>Understand every decision</h2></div><span>{total} explanations</span></div>
            <div className="lx-review-pills">
              {questions.map((q, i) => <button type="button" key={q.id} onClick={() => setReviewIndex(i)} className={`lx-review-pill ${i === reviewIndex ? "active" : ""} ${answers[q.id] === result.review.find(r => r.id === q.id)?.answer ? "is-correct" : "is-incorrect"}`}>{String(i+1).padStart(2,"0")}</button>)}
            </div>
            {(() => { const q=questions[reviewIndex], review=result.review.find(r=>r.id===q.id), ok=answers[q.id]===review.answer; return <div className="lx-review-detail" key={q.id}>
              <span className="lx-section-tag">QUESTION {String(reviewIndex+1).padStart(2,"0")} · {q.category}</span>
              <h3>{q.question}</h3>
              <p><b>Your answer:</b> {q.options[answers[q.id]]}</p>
              {!ok && <p><b>Correct answer:</b> {q.options[review.answer]}</p>}
              <div className={ok ? "lx-review-feedback good" : "lx-review-feedback"}><strong>{ok ? "Correct response" : "Learning opportunity"}</strong><p>{review.explanation}</p></div>
            </div>; })()}
          </section>
        </div>
      ) : (
        <div className="lx-workspace">
          <section className="lx-main">
            <div className="lx-progress-row"><div><span className="lx-section-tag">YOUR PROGRESS</span><strong>{answered} of {total} answered</strong></div><b>{progress}%</b></div>
            <div className="lx-progress-track"><span style={{width:`${progress}%`}}/></div>
            <article className="lx-question">
              <div className="lx-question-top"><span className="lx-category">{current.category}</span><span className="lx-count">QUESTION {String(index+1).padStart(2,"0")} <i>/ {String(total).padStart(2,"0")}</i></span></div>
              <h2>{current.question}</h2>
              <p className="lx-guidance">Choose the single best security response.</p>
              <div className="lx-options" role="radiogroup" aria-label={current.question}>
                {current.options.map((option, i) => { const active=answers[current.id]===i; return <button type="button" key={i} role="radio" aria-checked={active} className={`lx-option ${active ? "selected" : ""}`} onClick={() => selectAnswer(i)}><span className="lx-option-letter">{letters[i]}</span><span className="lx-option-label">{option}</span><span className="lx-option-check">{active && <CheckRounded fontSize="small"/>}</span></button>; })}
              </div>
              <div className="lx-question-footer"><button className="lx-btn lx-btn-ghost" type="button" disabled={index===0} onClick={() => setIndex(i=>i-1)}><ArrowBackRounded fontSize="small"/> Previous</button><span className="lx-autosave">Select your best answer</span>{index===total-1 ? <button className="lx-btn lx-btn-primary" type="button" disabled={answered!==total || submitting} onClick={submit}>Submit assessment <CheckCircleRounded fontSize="small"/></button> : <button className="lx-btn lx-btn-primary" type="button" onClick={() => setIndex(i=>i+1)}>Next question <ArrowForwardRounded fontSize="small"/></button>}</div>
            </article>
          </section>
          <aside className="lx-sidebar">
            <div className="lx-sidebar-head"><span className="lx-section-tag">EXAM NAVIGATOR</span><h3>Question overview</h3><p>Jump between questions and review your choices before submission.</p></div>
            <div className="lx-question-grid">{questions.map((q, i) => <button type="button" aria-label={`Question ${i+1}${answers[q.id]!==undefined ? ", answered" : ""}`} key={q.id} onClick={() => setIndex(i)} className={`lx-number ${i===index ? "current" : ""} ${answers[q.id]!==undefined ? "answered" : ""}`}>{String(i+1).padStart(2,"0")}</button>)}</div>
            <div className="lx-legend"><span><i className="lx-dot active"/>Current</span><span><i className="lx-dot answered"/>Answered</span><span><i className="lx-dot"/>Remaining</span></div>
            <div className="lx-sidebar-bottom"><span>{total - answered} questions remaining</span><button className="lx-submit" disabled={answered!==total} type="button" onClick={submit}>Finish assessment <ArrowForwardRounded fontSize="small"/></button></div>
          </aside>
        </div>
      )}
    </main>
  );
}
