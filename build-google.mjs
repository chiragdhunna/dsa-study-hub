import {build} from 'esbuild';
import {readFile, writeFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';

const options = {
  entryPoints: ['./google-entry.js'],
  bundle: true, minify: true, legalComments: 'inline',
  format: 'esm', platform: 'browser', write: false, logLevel: 'silent'
};

// On restricted Windows accounts esbuild can fail while walking ancestors
// for config files. Read the Firebase browser graph directly in that case.
const workspaceFiles = {
  name: 'workspace-files',
  setup(api) {
    api.onResolve({filter: /.*/}, async ({path, resolveDir}) => {
      if (path.startsWith('.')) {
        return {path: resolve(resolveDir || process.cwd(), path), namespace: 'workspace'};
      }
      const dir = resolve('node_modules', path);
      const pkg = JSON.parse(await readFile(resolve(dir, 'package.json'), 'utf8'));
      const entry = pkg.exports?.['.']?.browser?.import ?? pkg.browser ?? pkg.module ?? pkg.main;
      return {path: resolve(dir, entry), namespace: 'workspace'};
    });
    api.onLoad({filter: /.*/, namespace: 'workspace'}, async ({path}) => ({
      contents: await readFile(path, 'utf8'), resolveDir: dirname(path), loader: 'js'
    }));
  }
};

let result;
try {
  result = await build(options);
} catch (error) {
  const denied = error.errors?.some(({text}) =>
    /Cannot read directory .*Access is denied/i.test(text));
  if (process.platform !== 'win32' || !denied) throw error;
  console.info('Using workspace-only resolution for the Firebase browser bundle.');
  result = await build({...options, plugins: [workspaceFiles]});
}
await writeFile('public/google.js', result.outputFiles[0].contents);
