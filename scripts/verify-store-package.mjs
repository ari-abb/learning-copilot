import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const outputDir = path.resolve('.output/chrome-mv3');
const manifestPath = path.join(outputDir, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const packageJson = JSON.parse(await readFile(path.resolve('package.json'), 'utf8'));

const expectedPermissions = ['storage'];
const expectedHosts = [
  'https://generativelanguage.googleapis.com/*',
  'https://api.openai.com/*',
  'https://api.anthropic.com/*',
  'http://localhost/*',
  'https://localhost/*',
  'http://127.0.0.1/*',
  'https://127.0.0.1/*',
];
const expectedIconSizes = [16, 32, 48, 96, 128];

const failures = [];

const sameMembers = (actual = [], expected = []) =>
  actual.length === expected.length && expected.every((value) => actual.includes(value));

if (manifest.manifest_version !== 3) {
  failures.push(`Expected Manifest V3, found ${manifest.manifest_version}.`);
}

if (manifest.name !== 'Learning Copilot') {
  failures.push(`Unexpected extension name: ${manifest.name}.`);
}

if (manifest.version !== packageJson.version) {
  failures.push(`Manifest version ${manifest.version} does not match package version ${packageJson.version}.`);
}

if (!sameMembers(manifest.permissions, expectedPermissions)) {
  failures.push(`Permissions must be exactly ${JSON.stringify(expectedPermissions)}, found ${JSON.stringify(manifest.permissions || [])}.`);
}

if (!sameMembers(manifest.host_permissions, expectedHosts)) {
  failures.push(`Host permissions differ from the reviewed allowlist: ${JSON.stringify(manifest.host_permissions || [])}.`);
}

if (manifest.optional_permissions?.length || manifest.optional_host_permissions?.length) {
  failures.push('Unexpected optional permissions are present.');
}

const contentScripts = manifest.content_scripts || [];
if (contentScripts.length !== 1 || !sameMembers(contentScripts[0].matches, ['<all_urls>'])) {
  failures.push('The reviewed single content script with <all_urls> matches is missing or changed.');
}

const pngDimensions = async (filePath) => {
  const data = await readFile(filePath);
  const pngSignature = '89504e470d0a1a0a';
  if (data.length < 24 || data.subarray(0, 8).toString('hex') !== pngSignature || data.subarray(12, 16).toString('ascii') !== 'IHDR') {
    throw new Error('not a valid PNG with an IHDR header');
  }
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
};

for (const size of expectedIconSizes) {
  const relativePath = manifest.icons?.[String(size)];
  if (!relativePath) {
    failures.push(`Missing ${size}px manifest icon declaration.`);
    continue;
  }

  try {
    const dimensions = await pngDimensions(path.join(outputDir, relativePath));
    if (dimensions.width !== size || dimensions.height !== size) {
      failures.push(`${relativePath} is ${dimensions.width}x${dimensions.height}; expected ${size}x${size}.`);
    }
  } catch (error) {
    failures.push(`Cannot validate ${relativePath}: ${error.message}.`);
  }
}

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(entryPath));
    else files.push(entryPath);
  }
  return files;
};

const packagedFiles = await walk(outputDir);
for (const filePath of packagedFiles) {
  const relativePath = path.relative(outputDir, filePath);
  if (relativePath.endsWith('.map')) failures.push(`Source map must not be packaged: ${relativePath}.`);
  if (relativePath === 'wxt.svg') failures.push('Starter asset wxt.svg must not be packaged.');

  if (!/\.(?:js|html)$/u.test(relativePath)) continue;
  const source = await readFile(filePath, 'utf8');
  const forbiddenRemoteCodePatterns = [
    /(?:import|export)[^;\n]*?from\s*["']https?:\/\//u,
    /import\s*\(\s*["']https?:\/\//u,
    /importScripts\s*\(\s*["']https?:\/\//u,
    /<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//iu,
    /\beval\s*\(/u,
    /\bnew\s+Function\s*\(/u,
  ];
  if (forbiddenRemoteCodePatterns.some((pattern) => pattern.test(source))) {
    failures.push(`Potential remote or dynamically evaluated code found in ${relativePath}.`);
  }
}

const requiredFiles = [
  manifest.background?.service_worker,
  manifest.options_ui?.page,
  ...contentScripts.flatMap((entry) => [...(entry.js || []), ...(entry.css || [])]),
].filter(Boolean);

for (const relativePath of requiredFiles) {
  try {
    const fileStat = await stat(path.join(outputDir, relativePath));
    if (!fileStat.isFile()) failures.push(`Manifest target is not a file: ${relativePath}.`);
  } catch {
    failures.push(`Manifest target is missing: ${relativePath}.`);
  }
}

if (failures.length > 0) {
  console.error('Chrome Web Store package verification failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('Chrome Web Store package verification passed.');
  console.log(`- Manifest: MV${manifest.manifest_version}, ${manifest.name} ${manifest.version}`);
  console.log(`- API permissions: ${manifest.permissions.join(', ')}`);
  console.log(`- Reviewed host permissions: ${manifest.host_permissions.length}`);
  console.log(`- Correct icon dimensions: ${expectedIconSizes.join(', ')}`);
  console.log('- No remote/evaluated code patterns, source maps, or starter assets detected.');
}
