import React,{useEffect,useState} from 'react';
import html2canvas from 'html2canvas';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

const members=['김준민','유강민','전이정','마사토','최립우','장한음','김인후','박동규','천카이원','센','강우진'];
export default function App(){
  const [nickname,setNickname]=useState('');
  const [userid,setUserid]=useState('');
  const [sliders,setSliders]=useState(Array(members.length).fill(50));
  const [texts,setTexts]=useState(Array(members.length).fill(''));
  const [images,setImages]=useState(Array(members.length).fill(null));
  const [imagePreview,setImagePreview]=useState(null);
  const [isAdmin,setIsAdmin]=useState(false);
  const [showAdminModal,setShowAdminModal]=useState(false);
  const [adminPw,setAdminPw]=useState('');
  const [adminError,setAdminError]=useState('');

  useEffect(()=>{ const t=localStorage.getItem('admin_token'); if(t==='admin_ok')setIsAdmin(true); },[]);
  useEffect(()=>{ const p=new URLSearchParams(window.location.search); if(p.get('admin')==='1'||p.get('admin')==='true') setShowAdminModal(true); },[]);
  useEffect(()=>{ const h=(e)=>{ if((e.key==='L'||e.key==='l')&&e.shiftKey) setShowAdminModal(true); }; window.addEventListener('keydown',h); return ()=>window.removeEventListener('keydown',h); },[]);

  const submitAdmin=async()=>{
    setAdminError('');
    try{
      const res=await fetch('/api/verify-admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:adminPw})});
      const data=await res.json();
      if(data.ok){ localStorage.setItem('admin_token',data.token||'admin_ok'); setIsAdmin(true); setShowAdminModal(false); setAdminPw(''); }
      else setAdminError(data.error||'인증 실패');
    }catch(e){ setAdminError('서버 오류'); }
  }

  const logoutAdmin=()=>{ localStorage.removeItem('admin_token'); setIsAdmin(false); }
  const handleSliderChange=(i,v)=>{ const c=[...sliders]; c[i]=Number(v); setSliders(c); }
  const handleTextChange=(i,v)=>{ const c=[...texts]; c[i]=v; setTexts(c); }

  const handleUpload=async(i,file)=>{ if(!file) return; try{ const fileRef=ref(storage, `members/${i}_${Date.now()}_${file.name}`); await uploadBytes(fileRef,file); const url=await getDownloadURL(fileRef); const c=[...images]; c[i]=url; setImages(c); }catch(err){ alert('업로드 실패:'+ (err.message||err)); } }

  const generateImage=async()=>{ const el=document.getElementById('capture'); if(!el) return; const canvas=await html2canvas(el,{backgroundColor:'#ffffff',scale:2}); setImagePreview(canvas.toDataURL('image/png')); }

  return (
    <div className='p-6 bg-gray-100 min-h-screen'>
      {isAdmin&&<div className='text-right mb-2'><button onClick={logoutAdmin} className='text-sm text-red-500'>관리자 로그아웃</button></div>}
      <div className='mb-4 flex flex-col sm:flex-row gap-2'>
        <input value={nickname} onChange={e=>setNickname(e.target.value)} placeholder='닉네임' className='p-2 border flex-1' />
        <input value={userid} onChange={e=>setUserid(e.target.value)} placeholder='@아이디' className='p-2 border flex-1' />
      </div>
      <div className='space-y-4'>
        {members.map((m,i)=>(
          <div key={i} className='bg-white p-3 rounded shadow-sm flex flex-col sm:flex-row gap-3 items-start'>
            <div className='w-24 h-24 bg-gray-100 flex items-center justify-center overflow-hidden rounded'>
              {images[i]?<img src={images[i]} alt={m} className='object-cover w-full h-full'/>:<span className='text-sm text-gray-500'>사진 없음</span>}
            </div>
            <div className='flex-1'>
              <div className='font-semibold'>{m}</div>
              <div className='mt-2'><label className='text-sm'>공/수: {sliders[i]}% / {100-sliders[i]}%</label>
                <input type='range' min='0' max='100' value={sliders[i]} onChange={e=>handleSliderChange(i,e.target.value)} className='w-full' />
              </div>
              <textarea placeholder='설명 입력' className='w-full border rounded mt-2 p-2' value={texts[i]} onChange={e=>handleTextChange(i,e.target.value)} />
            </div>
            {isAdmin&&<div className='flex flex-col gap-2'><input type='file' accept='image/*' onChange={e=>handleUpload(i,e.target.files[0])} /><div className='text-xs text-gray-500'>사진 업로드</div></div>}
          </div>
        ))}
      </div>
      <div className='mt-6 flex gap-2'><button onClick={generateImage} className='px-4 py-2 bg-blue-600 text-white rounded'>이미지 생성</button></div>
      <div id='capture' className='mt-6 bg-white p-6'><div className='text-xl font-bold mb-4'>{nickname} | {userid}</div>{members.map((m,i)=>(<div key={i} className='border-b py-2'><div className='font-semibold'>{m} | 공 {sliders[i]}% / 수 {100-sliders[i]}%</div><div className='text-gray-700'>{texts[i]}</div></div>))}</div>
      {imagePreview&&(<div className='mt-6'><h3 className='font-semibold'>이미지 미리보기</h3><img src={imagePreview} alt='result' className='border mt-2 w-full' /></div>)}
      {showAdminModal&&(<div className='fixed inset-0 bg-black/40 flex items-center justify-center z-50'><div className='bg-white p-6 rounded shadow max-w-sm w-full'><h3 className='font-semibold mb-2'>관리자 비밀번호 입력</h3><input type='password' value={adminPw} onChange={e=>setAdminPw(e.target.value)} className='w-full border p-2 mb-2' placeholder='비밀번호' /><div className='flex gap-2'><button onClick={submitAdmin} className='bg-blue-600 text-white px-3 py-1 rounded'>로그인</button><button onClick={()=>setShowAdminModal(false)} className='px-3 py-1 border rounded'>취소</button></div>{adminError&&<div className='text-red-500 mt-2 text-sm'>{adminError}</div>}<div className='text-xs text-gray-500 mt-3'>Hint: URL에 <code>?admin=1</code> 추가 또는 Shift+L</div></div></div>)}
    </div>
  )
}
