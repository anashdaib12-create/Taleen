/* يشتغل قبل رسم الصفحة: يحدّد حالة المقدمة وطريقة الطلب. ملف منفصل حتى تمنع CSP أي سكربت داخل HTML */
(function(){var d=document.documentElement;d.classList.add('js');
try{if(sessionStorage.getItem('taleen-intro')==='1')d.classList.add('no-intro');}catch(e){}
try{var r=localStorage.getItem('taleen-region');if(r==='riyadh'||r==='outside')d.dataset.region=r;}catch(e){}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('rm');})();
