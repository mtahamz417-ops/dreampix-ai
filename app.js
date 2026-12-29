const btn=document.getElementById('generate'), statusEl=document.getElementById('status'), result=document.getElementById('result');
btn.addEventListener('click', async()=>{
 const prompt=document.getElementById('prompt').value.trim();
 if(!prompt){statusEl.textContent='لطفاً اول توضیح تصویر را بنویس.';return;}
 btn.disabled=true;result.innerHTML='';statusEl.textContent='در حال ساخت تصویر… ممکن است کمی طول بکشد.';
 const style=document.getElementById('style').value;
 try{
  const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,style,aspect_ratio:document.getElementById('ratio').value})});
  const data=await response.json();
  if(!response.ok) throw new Error(data.error||'ساخت تصویر ناموفق بود.');
  const urls=Array.isArray(data.output)?data.output:[data.output];
  const url=urls.find(x=>typeof x==='string'&&x.startsWith('http'));
  if(!url) throw new Error('سرویس تصویری برنگرداند. دوباره تلاش کن.');
  const img=document.createElement('img');img.src=url;img.alt='تصویر ساخته‌شده';result.appendChild(img);
  const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.textContent='باز کردن تصویر در اندازه کامل';link.style.color='#c3a7ff';result.appendChild(link);
  statusEl.textContent='تصویر آماده شد ✨';
 }catch(e){statusEl.textContent='خطا: '+e.message;}
 finally{btn.disabled=false;}
});
document.getElementById('lang').addEventListener('click',()=>alert('نسخه‌ی فعلی رابط فارسی است؛ نسخه‌ی انگلیسی در مرحله‌ی بعد اضافه می‌شود.'));
