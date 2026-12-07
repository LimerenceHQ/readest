import { readFileSync, writeFileSync } from 'node:fs';

const android = 'src-tauri/gen/android/app';
const appId = 'io.github.limerencehq.readest';
function change(path, transform) {
  const source = readFileSync(path, 'utf8');
  const output = transform(source);
  if (output === source) throw new Error('Expected to update ' + path);
  writeFileSync(path, output);
}

change(android + '/build.gradle.kts', source =>
  source.replace('applicationId = "com.bilingify.readest"', 'applicationId = "' + appId + '"'),
);
change(android + '/src/main/res/values/strings.xml', source =>
  source.replace(/(<string name="(?:app_name|main_activity_title)">)[^<]+/g, '$1Readest Local'),
);
change(android + '/src/main/AndroidManifest.xml', source =>
  source.replace(/\s*<intent-filter android:label="oauth">[\s\S]*?<\/intent-filter>/, ''),
);
change('src-tauri/tauri.conf.json', source => {
  const config = JSON.parse(source);
  config.build.beforeBuildCommand = 'pnpm build';
  config.bundle.createUpdaterArtifacts = false;
  config.plugins['deep-link'].mobile = config.plugins['deep-link'].mobile.filter(
    link => link.host !== 'web.readest.com',
  );
  return JSON.stringify(config, null, 2) + '\n';
});
