// 按需加载原片分段，兼容网站和直接打开本地 HTML。
window.loadCourseMovie = (() => {
  const cache = new Map();
  function part(path, attempt = 0) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let bytes;
      script.receive = text => {
        if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(text);
        else {
          const raw = atob(text);
          bytes = new Uint8Array(raw.length);
          for (let i=0; i<raw.length; i++) bytes[i]=raw.charCodeAt(i);
        }
      };
      script.onload = script.onerror = () => {
        script.remove();
        script.receive = null;
        if (bytes) return resolve(bytes);
        if (attempt<2) setTimeout(()=>resolve(part(path, attempt+1)), 800*(attempt+1));
        else reject(new Error('未能加载视频分段 '+path));
      };
      script.src = path;
      document.head.append(script);
    });
  }
  return function load(path, count) {
    if (!cache.has(path)) {
      const job = (async () => {
        const pieces=[];
        let cursor=0;
        async function worker(){
          while(cursor<count){
            const i=cursor++;
            pieces[i]=await part(path+'/'+i+'.js');
          }
        }
        await Promise.all([worker(),worker(),worker(),worker()]);
        return new Blob(pieces, {type:'video/mp4'});
      })().catch(e=>{ cache.delete(path); throw e; });
      cache.set(path, job);
    }
    return cache.get(path);
  };
})();
