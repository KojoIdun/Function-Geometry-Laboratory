import { readFile, writeFile, mkdir, copyFile, rm, mkdtemp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "dist");
const includeFilms = process.argv.includes("--films");
const filmSource = includeFilms ? path.resolve(process.argv[process.argv.indexOf("--films")+1]) : null;
const plugins = [];
if (process.argv.includes("--partial")) {
  plugins.push({
    name: "in-progress-models",
    setup(t) {
      t.onResolve({filter: /^\.\/models\/.*\.mjs$/}, args => {
        if (!existsSync(path.resolve(args.resolveDir, args.path))) return {path: args.path, namespace: "missing"};
      });
      t.onLoad({filter: /.*/, namespace: "missing"}, () => ({
        contents: 'export const studies=[]; export const essay="";', loader: "js"
      }));
    }
  });
}

const [template, css, bundle] = await Promise.all([
  readFile(path.join(root, "index.template.html"), "utf8"),
  readFile(path.join(root, "site.css"), "utf8"),
  build({absWorkingDir: root, entryPoints: ["app.mjs"], bundle: true,
    write: false, target: "es2020", minify: true, legalComments: "inline", plugins})
]);
const html = template.replace("/* STYLE */", () => css)
  .replace("/* FILMS */", () => includeFilms ? "yes" : "no")
  .replace("/* SCRIPT */", () => bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
await mkdir(output, {recursive:true});
await Promise.all([
  writeFile(path.join(output,"index.html"), html),
  ...["README.md","DESIGN.md","WORKLOG.md"].map(file =>
    copyFile(path.join(root,file), path.join(output,file)))
]);
if (!process.argv.includes("--partial")) {
  const {studies, familyNames} = await import("./catalog.mjs");
  const report = ["# In-Place Hyperspace", "", "100 mathematical transformations in 4D and 5D.", ""];
  for (const family of familyNames) {
    const group = studies.filter(study => study.family === family);
    report.push("## " + family, "", group[0].essay, "");
    for (const study of group) {
      report.push("### " + study.title + " · " + study.dimension + "D", "",
        study.summary, "", "**Model law**", "", study.law, "",
        "**Argument**", "", study.proof, "", "**Studio experiment**", "", study.experiment, "",
        "**Scope**", "", study.caveat, "", "**Further investigation**", "", study.extension, "");
    }
  }
  await writeFile(path.join(output,"STUDIES.md"), report.join("\n"));
  if (includeFilms) {
    await mkdir(path.join(output,"films"),{recursive:true});
    await Promise.all(studies.map(study=>copyFile(
      path.join(filmSource,study.id+".mp4"),path.join(output,"films",study.id+".mp4"))));
    const temporary = await mkdtemp(path.join(tmpdir(),"in-place-hyperspace-"));
    try {
      const archive = path.join(temporary,"in-place-offline.zip");
      execFileSync("zip", ["-q","-0","-r",archive,"index.html","README.md","DESIGN.md","WORKLOG.md","STUDIES.md","films"],
        {cwd:output});
      await copyFile(archive,path.join(output,"in-place-offline.zip"));
    } finally {
      await rm(temporary,{recursive:true});
    }
  }
}
console.log("Built " + path.join(output,"index.html"));
