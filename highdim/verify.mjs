import assert from "node:assert/strict";
import { studies, studyById, familyNames } from "./catalog.mjs";
import { comparisons } from "./connections.mjs";
import { coordinateNames, metricWitness } from "./display.mjs";

const phases = [0,.13,.25,.5,.73,.8,.93,1], controls = [0,.11,.4,.5,.7,.91,1];
const stories = item => [item.summary,item.law,item.proof,item.experiment,item.caveat,item.extension,item.essay].join(" ")
  .match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
assert.equal(studies.length,100);
assert.equal(studyById.size,100);
assert.equal(familyNames.length,6);
assert.deepEqual(new Set(studies.map(study=>study.dimension)),new Set([4,5]));
for (const route of comparisons) {
  assert.ok(route.reason && route.title);
  assert.ok(route.ids.length >= 2 && route.ids.every(id=>studyById.has(id)), route.title);
}
let checkedStates=0, lowWords=Infinity, highWords=0;
for (const study of studies) {
  const {id,dimension} = study;
  for (const field of ["title","summary","law","proof","experiment","caveat","secondary","extension","essay"])
    assert.ok(typeof study[field]==="string"&&study[field].trim().length>5,id+" "+field);
  assert.ok(/^[a-z0-9-]+$/.test(id),id);
  assert.equal(coordinateNames(study).length,dimension,id);
  const words=stories(study);
  assert.ok(words>=800,id+" has "+words+" reading words");
  lowWords=Math.min(lowWords,words);
  highWords=Math.max(highWords,words);
  assert.equal(study.verify(),true,id+" verification");
  let changesWithT=false,changesWithQ=false,metricChange=false;
  const first=study.sample(0,.5);
  const conditional=new Set(study.conditionalIds ?? []);
  const ids=first.map(point=>point.id).filter(id=>!conditional.has(id));
  for (const q of controls) {
    const initial = study.sample(0,q);
    for (const t of phases) {
      const next=study.sample(t,q);
      checkedStates++;
      assert.ok(next.length>=2&&next.length<=128,id+" sample budget");
      assert.equal(new Set(next.map(point=>point.id)).size,next.length,id+" duplicate labels");
      assert.deepEqual(new Set(next.map(point=>point.id).filter(id=>!conditional.has(id))),
        new Set(ids),id+" changing persistent labels");
      for (const {coords,group,id: pointId} of next) {
        assert.ok(String(pointId).length>0,id+" empty label");
        assert.equal(coords.length,dimension,id+" lost a source dimension");
        assert.ok(coords.every(Number.isFinite),id+" nonfinite coordinates");
        assert.ok(Number.isInteger(group)&&group>=0&&group<=5,id+" group");
      }
      const diagnostic=metricWitness(initial,next);
      changesWithT ||= diagnostic.rms>1e-8;
      metricChange ||= Math.abs(diagnostic.pair?.delta??0)>1e-8;
      changesWithQ ||= metricWitness(study.sample(t,.5),next).rms>1e-8;
      for (const item of study.measure?.(t,q)??[]) {
        assert.ok(typeof item.label==="string"&&
          (typeof item.value==="string"||Number.isFinite(item.value)),id+" invalid witness");
      }
    }
  }
  assert.ok(changesWithT&&changesWithQ,id+" needs two active model controls");
  assert.ok(metricChange,id+" no sampled internal metric change");
}
console.log(studies.length+" studies and "+checkedStates+" model states passed.");
console.log(comparisons.length+" mathematical comparisons and word counts "+lowWords+"–"+highWords+" verified.");
