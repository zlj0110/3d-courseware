const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const modules=fs.existsSync('_work/node_modules/three')?'_work/node_modules':'node_modules'
const get=p=>fs.readFileSync(p,'utf8')
const icons={}
for (let name of ('volume volume-off arrows-maximize arrows-minimize list-details arrow-right arrow-left chevron-right chevron-left '+
 'book-2 school atom-2 music antenna gauge trophy device-speaker zoom-in zoom-out rotate-360 hand-move hand-click rotate-3d refresh check x arrow-back-up clipboard-check clipboard-list '+
 'player-play player-stop bulb flask-2 pencil bookmark flag-check home list-check calculator clock stopwatch plus minus sparkles eye ear ruler-2 waves-electricity notes download trash help').split(' ')){
 const file=modules+'/@tabler/icons/icons/outline/'+name+'.svg'
 if(fs.existsSync(file))icons[name]=get(file).replace(/[\r\n]/g,'').replace('<svg','<svg aria-hidden="true"')
 else console.log('missing icon',name)
}
let licenses=['three/LICENSE','@tabler/icons/LICENSE'].map(s=>s.split('/')[0]+'\n'+get(modules+'/'+s)).join('\n\n')+'\nNoto Sans SC\n'+get('src/OFL.txt')
fs.writeFileSync('LICENSES.txt',licenses)
require(path.resolve(modules,'esbuild')).buildSync({
 entryPoints:['src/app.js'],bundle:true,charset:'utf8',target:'es2020',minify:true,
 alias:{'three/addons':path.resolve(modules,'three/examples/jsm'),three:path.resolve(modules,'three')},
 define:{__ICONS__:JSON.stringify(icons)},loader:{'.glb':'binary','.png':'dataurl'},mainFields:['module','main'],legalComments:'none',
 banner:{js:'/*\n'+licenses.replaceAll('*/','* /')+'\n*/'},outfile:'js/lab.js'
})
// Keep generated GLSL source readable in the static distribution.
fs.writeFileSync('js/lab.js',get('js/lab.js').replace(/[ \t]+$/gm,'').replace(/^(?:[ \t]*\t)+/gm,s=>s.replace(/ /g,'')))
fs.writeFileSync('css/style.css',get('src/style.css').replace('@SKY@',fs.readFileSync('src/sky.webp').toString('base64')).replace('@FONT@',fs.readFileSync('src/type.woff2').toString('base64')))
let h=get('index.html').replace('<link rel="stylesheet" href="css/style.css">',()=>'<style>'+get('css/style.css')+'</style>').replace('<script src="js/lab.js"></script>',()=>'<script>'+get('js/lab.js').replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync('interactive.html',h)
console.log('Standalone',Buffer.byteLength(h))
