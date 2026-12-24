/**
 * Google Play'e yüklenecek AAB'yi imzalar: `npm run sign`
 *
 * Yükleme anahtarı projenin dışında durur ve ilk çalıştırmada oluşturulur. Parolayı keytool ile
 * jarsigner doğrudan klavyeden okur; parola hiçbir dosyaya yazılmaz, bu betik de görmez.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = join(root, 'android/app/build/outputs/bundle/release/app-release.aab');
const version = readFileSync(join(root, 'android/app/build.gradle'), 'utf8').match(/versionName "([^"]+)"/)[1];
const signed = join(root, `Mirnavya-${version}.aab`);
const key = process.env.MIRNAVYA_KEY ?? join(homedir(), 'Documents', 'Mirnavya-anahtar', 'mirnavya-upload.jks');
const jdk = process.env.JAVA_HOME ?? join(homedir(), '.jdks', 'temurin-21');

function fail(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

/** Girdi ve çıktı terminale bağlı kalır: yoksa Java parolayı yazarken ekranda gösterir */
function run(tool, args) {
  const r = spawnSync(join(jdk, 'bin', tool), args, { stdio: 'inherit' });
  if (r.error) fail(`${tool} çalışmadı. JDK 21 bulunamadı: ${jdk}`);
  return r.status === 0;
}

if (!existsSync(bundle)) fail('İmzalanacak AAB yok. Önce derle: npm run aab');

if (!existsSync(key)) {
  console.log('Yükleme anahtarın henüz yok, şimdi oluşturuluyor.');
  console.log('En az 6 karakterlik bir parola belirle ve iki kez yaz (yazarken ekranda görünmez).');
  console.log('Parolayı ve anahtar dosyasını sakla: oyunun her güncellemesi bu anahtarla imzalanacak.\n');
  mkdirSync(dirname(key), { recursive: true });
  const made = run('keytool', [
    '-genkeypair', '-keystore', key, '-storetype', 'PKCS12', '-alias', 'upload',
    '-keyalg', 'RSA', '-keysize', '4096', '-validity', '10000', '-dname', 'CN=Mirnavya',
  ]);
  // keytool kısa ya da uyuşmayan parolada vazgeçse de 0 döndürüyor, bu yüzden dosyaya da bakılır
  if (!made || !existsSync(key)) fail('Anahtar oluşturulamadı. Parola en az 6 karakter olmalı ve iki yazış aynı olmalı; komutu yeniden çalıştır.');
  console.log(`\nAnahtar oluşturuldu: ${key}`);
}

console.log('\nAAB imzalanıyor. Anahtarın parolasını yaz:');
rmSync(signed, { force: true });
if (!run('jarsigner', ['-keystore', key, '-signedjar', signed, bundle, 'upload'])) {
  rmSync(signed, { force: true });
  fail('İmzalanamadı. Parola yanlış yazılmış olabilir; komutu yeniden çalıştır.');
}

const check = spawnSync(join(jdk, 'bin', 'jarsigner'), ['-verify', signed], { encoding: 'utf8' });
if (check.status !== 0 || !/jar verified/.test(check.stdout)) fail('İmza doğrulanamadı.');
console.log(`\nHazır. Yukarıdaki "self-signed" ve "timestamp" uyarıları Play için sorun değil.\nPlay Console'a yüklenecek dosya: ${signed}`);
