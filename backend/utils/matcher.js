const SKILLS = require("./skillsList");

/**
 * Extracts known skills from a raw block of text.
 * Case-insensitive, whole-word-ish matching (handles skills with dots/pluses like "node.js", "c++").
 */
function extractSkills(text) {
  if (!text) return [];
  const lowerText = text.toLowerCase();
  const found = new Set();

  for (const skill of SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Use loose boundaries since skills can contain special chars (c++, node.js)
    const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (pattern.test(` ${lowerText} `)) {
      found.add(skill);
    }
  }

  return Array.from(found);
}

/**
 * Compares resume skills vs job-description skills and returns a full analysis object.
 */
function analyzeMatch(resumeText, jobDescription) {
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobDescription);

  if (jobSkills.length === 0) {
    return {
      matchScore: 0,
      matchedSkills: [],
      missingSkills: [],
      resumeSkills,
      jobSkills,
      suggestions: [
        "We couldn't detect specific skills in the job description. Try pasting a more detailed JD."
      ]
    };
  }

  const resumeSkillSet = new Set(resumeSkills.map((s) => s.toLowerCase()));
  const matchedSkills = jobSkills.filter((s) => resumeSkillSet.has(s.toLowerCase()));
  const missingSkills = jobSkills.filter((s) => !resumeSkillSet.has(s.toLowerCase()));

  const matchScore = Math.round((matchedSkills.length / jobSkills.length) * 100);

  const suggestions = [];
  if (missingSkills.length > 0) {
    suggestions.push(
      `Consider adding or highlighting these skills if you have them: ${missingSkills.slice(0, 6).join(", ")}.`
    );
  }
  if (matchScore < 50) {
    suggestions.push(
      "Your match score is low. Tailor your resume's skills section and project descriptions to mirror the language used in this job description."
    );
  } else if (matchScore < 80) {
    suggestions.push(
      "Good overlap. Add 1-2 bullet points showing measurable impact using the missing skills above, if applicable."
    );
  } else {
    suggestions.push("Strong match! Make sure your top matched skills appear near the top of your resume.");
  }
  if (resumeSkills.length < 5) {
    suggestions.push("Your resume lists very few recognizable skills — consider adding a dedicated Skills section.");
  }

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    resumeSkills,
    jobSkills,
    suggestions
  };
}

module.exports = { extractSkills, analyzeMatch };
