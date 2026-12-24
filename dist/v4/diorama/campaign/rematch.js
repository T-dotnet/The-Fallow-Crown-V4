// A heroic rematch opens only after its first victory. Grant that in the
// study's own drawer, never in the campaign's.
{const q=new URLSearchParams(window.location.search);
 if(q.get('heroic')==='1')try{
  const key='fallow.lantern.2',book=JSON.parse(localStorage.getItem(key)),done=book.profile.cleared,id=q.get('battle');
  if(!done.includes(id)){done.push(id);localStorage.setItem(key,JSON.stringify(book))}
 }catch{}}
