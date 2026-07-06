export default function MatchResult({ result }) {
  if (!result) return null;

  const { matchScore, matchedSkills, missingSkills, suggestions, resumeFileName, jobTitle } = result;

  const scoreColor = matchScore >= 80 ? "var(--good)" : matchScore >= 50 ? "var(--warn)" : "var(--bad)";

  return (
    <div className="result-card">
      <div className="result-header">
        <div>
          <h3>{jobTitle || "Job Match Result"}</h3>
          <p className="result-subtitle">Resume: {resumeFileName}</p>
        </div>
        <div className="score-ring" style={{ "--score-color": scoreColor }}>
          <span className="score-number">{matchScore}%</span>
          <span className="score-label">match</span>
        </div>
      </div>

      <div className="skills-columns">
        <div>
          <h4 className="skills-heading matched">✓ Matched Skills ({matchedSkills.length})</h4>
          <div className="skill-tags">
            {matchedSkills.length === 0 && <span className="empty-note">None found</span>}
            {matchedSkills.map((s) => (
              <span key={s} className="tag tag-matched">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="skills-heading missing">✗ Missing Skills ({missingSkills.length})</h4>
          <div className="skill-tags">
            {missingSkills.length === 0 && <span className="empty-note">None — great coverage!</span>}
            {missingSkills.map((s) => (
              <span key={s} className="tag tag-missing">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {suggestions && suggestions.length > 0 && (
        <div className="suggestions-box">
          <h4 className="skills-heading">💡 Suggestions</h4>
          <ul>
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
