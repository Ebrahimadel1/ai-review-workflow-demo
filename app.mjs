import {createReviewWorkflow,mockReplyProvider} from './review-engine.mjs';
const seed=[
  {
    "id": "DEMO-101",
    "rating": 5,
    "comment": "The guide was welcoming and the itinerary was well organized."
  },
  {
    "id": "DEMO-102",
    "rating": 3,
    "comment": "A pleasant visit, although the meeting point instructions could be clearer."
  },
  {
    "id": "DEMO-103",
    "rating": 2,
    "comment": "The pickup was delayed and we would have appreciated an update."
  }
];
let workflow=createReviewWorkflow(seed,mockReplyProvider), selected=seed[0].id;
const el=id=>document.getElementById(id);
const label={pending:'Pending',draft:'Draft ready',approved:'Approved',synced:'Synced'};
function current(){return workflow.list().find(r=>r.id===selected);}
function render(){
  const reviews=workflow.list(), r=current();
  el('reviews').replaceChildren();
  for(const item of reviews){
    const btn=document.createElement('button');
    btn.type='button';btn.className='review'+(item.id===selected?' selected':'');
    const name=document.createElement('strong'); name.textContent=item.id+' · '+item.rating+'/5';
    const state=document.createElement('span'); state.textContent=label[item.status];
    const comment=document.createElement('p'); comment.textContent=item.comment;
    btn.append(name,state,comment);
    btn.addEventListener('click',()=>{selected=item.id;render();el('notice').textContent='Review selected.';});
    el('reviews').append(btn);
  }
  el('review-id').textContent=r.id;el('review-rating').textContent=r.rating+'/5';
  el('review-comment').textContent=r.comment;el('state').textContent=label[r.status];
  el('reply').value=r.draft;el('reply').disabled=r.status!=='draft';
  el('generate').disabled=!['pending','draft'].includes(r.status);
  el('approve').disabled=r.status!=='draft';el('sync').disabled=r.status!=='approved';
  el('rows').textContent=JSON.stringify(workflow.rows(),null,2);el('counter').textContent=String(workflow.rows().length);
}
function action(fn,message){
  try{fn();render();el('notice').textContent=message;el('notice').dataset.error='false';}
  catch(e){el('notice').textContent=e.message;el('notice').dataset.error='true';}
}
el('generate').addEventListener('click',()=>action(()=>workflow.generate(selected),'Simulated reply generated. Edit and approve it.'));
el('approve').addEventListener('click',()=>action(()=>workflow.approve(selected,el('reply').value),'Human approval recorded.'));
el('sync').addEventListener('click',()=>action(()=>workflow.sync(selected),'Review data synchronized to the simulated store.'));
el('reset').addEventListener('click',()=>{workflow=createReviewWorkflow(seed,mockReplyProvider);selected=seed[0].id;render();el('notice').textContent='Demo reset.';});
render();
