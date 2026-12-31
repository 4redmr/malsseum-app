# 말씀 동행 설치형(폰 저장) 버전 만들기
# 사용: python3 build.py <claude 아티팩트 index.html 경로>
# 아티팩트 index.html을 받아서 이 폴더의 index.html을 새로 만듭니다.
import sys, re, os
src = sys.argv[1] if len(sys.argv) > 1 else '/home/user/bible-app/index.html'
s = open(src, encoding='utf-8').read()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site', 'index.html')

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

# claude.ai 전용 메타 정보 빼기
s = re.sub(r'<meta name="claude:[^>]*>\n?', '', s)

# 앱 정보, 아이콘, 폰 저장 도우미
SHIM = r'''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#5b1630">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="말씀 동행">
<link rel="icon" href="icon-192-lamp.png">
<link rel="apple-touch-icon" href="apple-touch-icon-lamp.png">
<script>
/* 설치형 버전: 모든 기록과 사진을 이 기기에만 저장해요 */
(function(){
  const BL='malsseum-blobs';
  const key=id=>new URL('/_blob/'+id,location.origin).href;
  const assets={
    async upload(b){const id='L'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      const c=await caches.open(BL);await c.put(key(id),new Response(b,{headers:{'content-type':b.type||'image/jpeg'}}));
      return{id,url:'/_blob/'+id}},
    async delete(id){try{(await caches.open(BL)).delete(key(id))}catch{}}
  };
  const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:'application/json'});
    const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'}}};
  window.claude={use:k=>k==='assets'?assets:k==='downloads'?downloads:null};
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  if(/netlify\.app$/.test(location.hostname))document.documentElement.classList.add('netlify');
})();
</script>
'''
rep('<title>말씀 동행</title>\n', '<title>말씀 동행</title>\n' + SHIM)

# 이 버전에 없는 기능 숨기기: 함께 읽기 방, AI 성경공부, 공유 버튼
rep("more:[['together','함께'],", 'more:[')
rep('<a href="#together" data-g="more">더보기</a>', '<a href="#quiz" data-g="more">더보기</a>')
rep("['ask','AI 성경공부'],", '')
rep('</style>\n<style id="wcCss">',
    '#hTeam,[data-nshare],[data-psh],[data-pshare],#migrate{display:none!important}\n.netlify #toast{bottom:84px}.netlify body{padding-bottom:70px}\n</style>\n<style id="wcCss">')
# 사진이 claude.ai 안내문 대신
s = s.replace("사진은 claude.ai에 로그인한 상태에서 넣을 수 있어요", "사진을 저장하지 못했어요")

# claude.ai 미리보기용 스크립트 빼기
s = re.sub(r'<script type="module">const h=self\.claude\?\.hot.*?</script>\n?', '', s, flags=re.S)

open(out, 'w', encoding='utf-8').write(s)
print('만들었어요:', out, len(s))
