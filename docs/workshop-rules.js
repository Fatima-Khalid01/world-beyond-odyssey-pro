export const STAGE_COUNT = 5;
export const SAVE_VERSION = 2;
export const INTERACTION_RADIUS = 4.8;

export function workshopProgress(data = {}) {
  const count = value => Math.min(STAGE_COUNT, Math.max(0, Math.floor(Number(value) || 0)));
  return {go:count(data.go), python:count(data.python), discovery:!!data.discovery};
}

export function restoreWorkshop(data = {}) {
  if (!data || typeof data !== "object") data={};
  const p=workshopProgress(data);
  // Version 1 recorded the Play stage when Continue was selected.
  const powered=data.version===SAVE_VERSION ? !!data.powered : p.go>=3 || p.python>=3;
  return {...p, version:SAVE_VERSION, powered};
}

export function completeWorkshopStage(data, language, stage) {
  const next=restoreWorkshop(data);
  if (!["go","python"].includes(language) || !Number.isInteger(stage) ||
      stage<0 || stage>=STAGE_COUNT || next[language]!==stage) return next;
  next[language]=stage+1;
  if(stage===2) next.powered=true;
  return next;
}

export function workshopTargetAt(x,z) {
  const consoleDistance=Math.hypot(x-20.5,z-1);
  const prismDistance=Math.hypot(x-28,z+6);
  if(Math.min(consoleDistance,prismDistance)>INTERACTION_RADIUS)return null;
  return prismDistance<consoleDistance?"discovery":"terminal";
}

export function saveWorkshop(data) {
  const p=restoreWorkshop(data);
  return {...p,...workshopScore(p)};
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
