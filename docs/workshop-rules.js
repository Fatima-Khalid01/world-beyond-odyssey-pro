export const STAGE_COUNT = 5;

export function workshopProgress(data = {}) {
  const count = value => Math.min(STAGE_COUNT, Math.max(0, Math.floor(Number(value) || 0)));
  return {go:count(data.go), python:count(data.python), discovery:!!data.discovery};
}

export function workshopScore(progress) {
  const p=workshopProgress(progress);
  const xp=(p.go+p.python)*20+(p.discovery?30:0);
  return {xp, level:1+Math.floor(xp/100)};
}

export function markerUnlocked(progress) {
  const p=workshopProgress(progress);
  return p.go===STAGE_COUNT || p.python===STAGE_COUNT;
}

export function matchesWorkshopProgram(source, template) {
  // Guided exercise only. This compares a fixed pattern without executing code.
  const normalize = text => text.replace(/\s+/g,"");
  return normalize(source)===normalize(template.replace("__","charge * 2"));
}
