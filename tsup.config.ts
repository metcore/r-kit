import { readFileSync, rmSync } from 'node:fs';
import { defineConfig, type Options } from 'tsup';

// Beberapa build menulis ke dist yang sama, jadi dist dibersihkan sekali di
// sini; `clean: true` per build akan saling menghapus keluaran.
rmSync('dist', { recursive: true, force: true });

// Setiap `export * from './components/<nama>'` di sebuah entry dijadikan
// entry tersendiri. Bersama code splitting ESM, dist/index.js dan
// dist/clients.js tinggal berisi re-ekspor ke file per komponen, sehingga
// bundler aplikasi hanya memuat komponen yang diimpor.
const componentEntries = (barrel: string): string[] =>
  [
    ...readFileSync(barrel, 'utf8').matchAll(
      /from '\.\/(components\/[\w-]+)'/g
    ),
  ].map(([, dir]) => `src/${dir}/index.ts*`);

const shared: Options = {
  sourcemap: false,
  minify: false,
  treeshake: false,
  tsconfig: './tsconfig.build.json',
  // tsup hanya meng-external-kan `dependencies` dan `peerDependencies`.
  // Daftar ini pengaman kalau salah satunya pindah ke devDependencies lagi:
  // pustaka di bawah tidak boleh pernah ikut terbundel ke dist.
  external: [
    /^react($|\/)/,
    /^react-dom($|\/)/,
    'clsx',
    'class-variance-authority',
    'tailwind-merge',
    /^@tiptap\//,
    /^prosemirror-/,
    /^shiki($|\/)/,
    /^@shikijs\//,
    /^prettier($|\/)/,
    /^react-router/,
  ],
};

// Nama chunk dibedakan per build supaya dua build ESM yang menulis ke
// dist/chunks tidak saling menimpa.
const chunkNames =
  (prefix: string): Options['esbuildOptions'] =>
  (options) => {
    options.chunkNames = `chunks/${prefix}-[hash]`;
  };

export default defineConfig([
  {
    ...shared,
    entry: [
      'src/index.ts',
      ...componentEntries('src/index.ts'),
      'src/index.css',
    ],
    loader: { '.css': 'css' },
    format: ['esm'],
    splitting: true,
    esbuildOptions: chunkNames('server'),
  },
  {
    ...shared,
    entry: ['src/clients.ts', ...componentEntries('src/clients.ts')],
    format: ['esm'],
    splitting: true,
    esbuildOptions: chunkNames('client'),
  },
  // CJS tidak dipecah: satu file per entry publik seperti sebelumnya.
  {
    ...shared,
    entry: ['src/index.ts', 'src/components/icons/index.tsx'],
    format: ['cjs'],
    splitting: false,
  },
  {
    ...shared,
    entry: ['src/clients.ts'],
    format: ['cjs'],
    splitting: false,
  },
  {
    entry: ['src/index.ts', 'src/clients.ts', 'src/components/icons/index.tsx'],
    format: ['esm', 'cjs'],
    dts: { only: true },
    tsconfig: './tsconfig.build.json',
  },
]);
