const esbuild = require('esbuild');
const sassPlugin = require('esbuild-sass-plugin').sassPlugin;
const isServe = process.argv.includes('--serve');
const basePath = process.env.KEY_QUEST_BASE_PATH || '';

const options = {
  entryPoints: ['app/javascript/key-quest/src/index.tsx'],
  bundle: true,
  outdir: 'public',
  entryNames: 'assets/application',
  assetNames: 'assets/[name]-[hash]',
  publicPath: isServe ? '/' : basePath || '/',
  plugins: [sassPlugin()],
  define: {
    'process.env.PUBLIC_URL': JSON.stringify(basePath || '/'),
    'process.env.NODE_ENV': JSON.stringify(isServe ? 'development' : 'production')
  },
  loader: {
    '.js': 'jsx',
    '.ts': 'tsx',
    '.tsx': 'tsx',
    '.html': 'text',
    '.sass': 'css',
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
    '.svg': 'file',
    '.mp3': 'file',
    '.wav': 'file',
    '.woff': 'file',
    '.woff2': 'file'
  }
};

async function runEsbuild() {
  try {
    if (isServe || process.argv.includes('--watch')) {
      const ctx = await esbuild.context(options);
      await ctx.watch();

      if (isServe) {
        const { port } = await ctx.serve({
          servedir: 'public',
          fallback: 'public/index.html',
          host: '0.0.0.0',
          port: Number(process.env.ESBUILD_PORT || 3001)
        });
        console.log(`👀 Esbuild is serving with live reload on port ${port}.`);
      } else {
        console.log('👀 Esbuild is watching for file changes...');
      }
    } else {
      await esbuild.build(options);
      console.log('✅ Esbuild completed successfully.');
    }
  } catch (error) {
    console.error('❌ Esbuild failed to start:', error);
    process.exit(1);
  }
}

runEsbuild();
