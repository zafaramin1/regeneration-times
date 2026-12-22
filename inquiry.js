(function(){
  'use strict';
  var $=function(id){return document.getElementById(id);};
  var entries=[], active=null, draftSource=null, popup=null, request=null, contactOptions=[];
  var historyQuery='', historyFilter='all', storageOK=true, storageBlocked=false, autoSaveTimer=null;
  var storageKey='rt-private-inquiries-v1', preferenceKey='rt-inquiry-auto-save-v1';
  var backend='https://regeneration-family-companion.zafaramin.chatgpt.site';
  var form=$('inquiry-form'), remember=$('inquiry-remember');
  var fields={recipient:$('inquiry-recipient'),subject:$('inquiry-subject'),question:$('inquiry-question'),body:$('inquiry-body'),due:$('inquiry-due')};
  function say(text){$('inquiry-status').textContent=text;}
  function sendSay(text){$('inquiry-send-status').textContent=text;}
  function updateRecipientHelp(){var ready=validEmail(fields.recipient.value.trim());$('inquiry-readiness').textContent=ready?'Ready to review and send':'Email address needed';$('inquiry-recipient-help').textContent=ready?'Check this recipient, edit the message if needed, then choose Open email to send.':'No verified email is available here yet. Use the official page to find a published email or contact form. You can also enter an email you have checked.';var link=$('inquiry-find-contact');link.hidden=ready||!draftSource||!safeURL(draftSource.url);link.href=draftSource&&safeURL(draftSource.url)||'#';}
  fields.recipient.addEventListener('input',updateRecipientHelp);
  function text(tag,value){var e=document.createElement(tag);e.textContent=value;return e;}
  function day(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
  function validDate(value){return !value||(/^\d{4}-\d{2}-\d{2}$/.test(value)&&!isNaN(Date.parse(value))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value);}
  function safeURL(url){try{var u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch(e){return '';}}
  function validEmail(value){return typeof value==='string'&&value.length<=200&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);}
  function contactsFor(source){
    if(!source)return [];
    var list=Array.isArray(source.contacts)?source.contacts.slice():[];
    if(validEmail(source.email)&&!list.some(function(c){return c&&typeof c.email==='string'&&c.email.toLowerCase()===source.email.toLowerCase();}))list.unshift({name:source.name||'Published contact',email:source.email,source_url:source.url,verified_on:source.verified_on});
    var seen=new Set();return list.filter(function(c){if(!c||!validEmail(c.email)||seen.has(c.email.toLowerCase()))return false;seen.add(c.email.toLowerCase());return true;}).slice(0,10).map(function(c){return {name:typeof c.name==='string'?c.name.slice(0,100):'Published contact',email:c.email,role:typeof c.role==='string'?c.role.slice(0,300):'',source_url:safeURL(c.source_url),verified_on:typeof c.verified_on==='string'?c.verified_on.slice(0,10):(source.verified_on||'')};});
  }
  function sourceContacts(story,resource){return contactsFor({contacts:contactsFor(story).concat(contactsFor(resource))});}
  function publish(){window.dispatchEvent(new CustomEvent('rt-inquiries-state',{detail:entries.length}));}
  function storageStatus(message){$('inquiry-storage-status').textContent=message;$('inquiry-autosave-status').textContent=message;}
  function persist(){
    storageOK=!storageBlocked;
    if(remember.checked&&!storageBlocked){try{localStorage.setItem(storageKey,JSON.stringify({version:1,items:entries}));}catch(e){storageOK=false;}}
    storageStatus(storageBlocked?'Saved history could not be read. Its browser copy is kept and will not be overwritten.':remember.checked?(storageOK?'Saved automatically on this browser. Return to My emails to find it.':'Browser saving failed. Export your email history before leaving.'):'Private session: changes stay in this tab. Automatic saving is off.');publish();return storageOK;
  }
  function flushAutoSave(){if(autoSaveTimer){clearTimeout(autoSaveTimer);autoSaveTimer=null;save('Draft saved automatically','',true);}}
  function scheduleAutoSave(){
    if(!draftSource)return;
    if(autoSaveTimer)clearTimeout(autoSaveTimer);
    storageStatus(remember.checked?'Saving changes…':'Private session: changes stay in this tab.');
    autoSaveTimer=setTimeout(function(){autoSaveTimer=null;save('Draft saved automatically','',true);},600);
  }
  Object.keys(fields).forEach(function(key){fields[key].addEventListener('input',scheduleAutoSave);fields[key].addEventListener('change',flushAutoSave);});
  function clean(items){
    if(!Array.isArray(items)||items.length>100)throw new Error('Choose an inquiry log with at most 100 inquiries.');
    var ids=new Set();return items.map(function(item){
      if(!item||typeof item.id!=='string'||item.id.length>100||ids.has(item.id)||!['Draft','Sent','Reply received','Closed'].includes(item.status)||!validDate(item.due))throw new Error('Invalid inquiry log.');ids.add(item.id);
      ['title','url','source','contactNote','recipient','subject','question','body','created'].forEach(function(k){if(typeof item[k]!=='string'||item[k].length> (k==='source'||k==='body'?6000:k==='question'?2000: k==='contactNote'?1500:500))throw new Error('Invalid inquiry fields.');});
      if(item.url&&!safeURL(item.url))throw new Error('Invalid source link.');
      if(item.recipient&&item.status!=='Draft'&&!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(item.recipient))throw new Error('Invalid contact email.');
      if(!Array.isArray(item.history)||item.history.length>100||!item.history.every(function(h){return h&&typeof h.at==='string'&&h.at.length<40&&!isNaN(Date.parse(h.at))&&typeof h.action==='string'&&h.action.length<100&&typeof h.note==='string'&&h.note.length<=3000;}))throw new Error('Invalid history.');
      return {storyId:typeof item.storyId==='string'&&/^[a-z0-9-]{1,160}$/.test(item.storyId)?item.storyId:'',resourceId:typeof item.resourceId==='string'&&/^[a-z0-9-]{1,160}$/.test(item.resourceId)?item.resourceId:'',id:item.id,status:item.status,due:item.due,title:item.title,url:item.url,source:item.source,contactNote:item.contactNote,recipient:item.recipient,subject:item.subject,question:item.question,body:item.body,created:item.created,contacts:contactsFor(item),history:item.history.map(function(h){return {at:h.at,action:h.action,note:h.note};})};
    });
  }
  try{
    remember.checked=localStorage.getItem(preferenceKey)!=='off';
    var rawStored=localStorage.getItem(storageKey);
    if(rawStored&&remember.checked){var stored=JSON.parse(rawStored);if(!stored||stored.version!==1)throw new Error('Unsupported saved email history');entries=clean(stored.items);}
  }catch(e){storageBlocked=true;storageOK=false;say('Saved email history could not be opened. Its browser copy is kept; it will not be overwritten.');}
  function sentBefore(item){return item.status==='Sent'||item.status==='Reply received'||item.history.some(function(h){return h.action==='Sent recorded by user';});}
  function openResearch(item){var selection={storyId:item.storyId||'',resourceId:item.resourceId||'',opened:false};window.dispatchEvent(new CustomEvent('rt-open-inquiry-source',{detail:selection}));if(!selection.opened)say('This source could not be opened inside the journal. Let the research library finish loading, then try again. The original-source link remains available in the email.');}
  function recordSent(item){
    if(!validEmail(item.recipient)){say('Add a valid recipient before recording Sent.');return;}
    if(item.history.length>=100){say('Export the log; this email has reached its history limit.');return;}
    if(!item.due){var date=new Date();date.setDate(date.getDate()+7);item.due=day(date);}
    item.status='Sent';item.history.push({at:new Date().toISOString(),action:'Sent recorded by user',note:'Sending confirmed by the reader; not delivery confirmation from the email provider.'});
    persist();renderList();if(active===item){fields.due.value=item.due;history();showCurrentStatus();}say('Marked as Sent. Find this email under My emails → Sent.'+(remember.checked&&storageOK?' It is saved on this browser.':' Automatic browser saving is off or unavailable; export a copy to keep this record.'));
  }
  function showCurrentStatus(){
    var state=active&&active.status||'Draft';$('inquiry-current-status').textContent=state==='Draft'?'Draft · sending not yet confirmed':state==='Sent'?'Sent · confirmed by you':state;
    $('inquiry-sent').hidden=state!=='Draft';
    var button=$('inquiry-open-story');button.hidden=!draftSource||!(draftSource.storyId||draftSource.resourceId);button.textContent=draftSource&&draftSource.storyId?'Read article in this journal':'View program in this journal';
  }
  function renderList(){
    var box=$('inquiry-list');box.replaceChildren();var sent=entries.filter(sentBefore).length;
    $('inquiry-history-count').textContent=entries.length+' saved emails · '+sent+' sent · '+entries.filter(function(e){return e.status==='Draft';}).length+' drafts';
    document.querySelectorAll('[data-inquiry-count]').forEach(function(n){n.textContent=entries.length?'('+entries.length+')':'';});
    var visible=entries.filter(function(item){return (historyFilter==='all'||historyFilter==='sent'&&sentBefore(item)||historyFilter==='draft'&&item.status==='Draft')&&(!historyQuery||[item.title,item.recipient,item.subject,item.body,item.source].join(' ').toLowerCase().indexOf(historyQuery)!==-1);}).slice().sort(function(a,b){return (b.history.length?b.history[b.history.length-1].at:b.created).localeCompare(a.history.length?a.history[a.history.length-1].at:a.created);});
    if(!visible.length){box.append(text('p',entries.length?'No emails match this view. Try All emails or another search.':'No saved emails here yet. Opening, copying or saving an email adds it to this list. Emails sent elsewhere do not appear automatically.'));return;}
    visible.forEach(function(item){
      var card=text('article','');card.className='email-history-card';card.setAttribute('data-email-id',item.id);
      var badge=text('p',item.status==='Draft'?'Draft · sending not confirmed':item.status==='Sent'?'Sent · confirmed by you':item.status);badge.className='email-status email-status-'+item.status.toLowerCase().replace(/ /g,'-');
      var title=text('h5',item.subject||item.title),recipient=text('p','To: '+(item.recipient||'Recipient not entered'));recipient.className='email-history-recipient';card.append(badge,title,recipient);
      var sentEvent=item.history.slice().reverse().find(function(h){return h.action==='Sent recorded by user';});
      if(sentEvent)card.append(text('p','Marked sent '+new Date(sentEvent.at).toLocaleString()));
      else card.append(text('p','Saved '+new Date(item.created).toLocaleString()));
      var actions=text('div','');actions.className='guide-actions';var view=text('button','View email');view.type='button';view.className='quiet-button';view.addEventListener('click',function(){edit(item);showRecipient();});actions.append(view);
      if(item.storyId||item.resourceId){var read=text('button',item.storyId?'Read article':'View program');read.type='button';read.className='quiet-button';read.addEventListener('click',function(){openResearch(item);});actions.append(read);}
      if(item.status==='Draft'){var mark=text('button','Mark as sent');mark.type='button';mark.className='quiet-button';mark.addEventListener('click',function(){recordSent(item);});actions.append(mark);}
      card.append(actions);box.append(card);
    });
  }
  function openEmailHistory(){flushAutoSave();window.dispatchEvent(new CustomEvent('rt-open-inquiries'));requestAnimationFrame(function(){$('my-emails-heading').scrollIntoView({block:'start'});$('my-emails-heading').focus({preventScroll:true});});}
  document.addEventListener('click',function(event){if(event.target.closest('[data-open-email-history]'))openEmailHistory();});
  $('inquiry-history-search').addEventListener('input',function(){historyQuery=this.value.trim().toLowerCase();renderList();});
  $('inquiry-history-filter').addEventListener('change',function(){historyFilter=this.value;renderList();});
  $('inquiry-open-story').addEventListener('click',function(){if(draftSource)openResearch(draftSource);});
  window.addEventListener('hashchange',function(){if(window.location.hash==='#my-emails')openEmailHistory();});
  function history(){var list=$('inquiry-history');list.replaceChildren();(active&&Array.isArray(active.history)?active.history:[]).forEach(function(h){list.append(text('li',new Date(h.at).toLocaleString()+': '+h.action+(h.note?' - '+h.note:'')));});}
  function edit(item){flushAutoSave();active=item;draftSource=item;contactOptions=contactsFor(item);form.hidden=false;$('inquiry-source-title').textContent=item.title;$('inquiry-source-note').textContent=item.source;$('inquiry-contact-note').textContent=item.contactNote;var link=$('inquiry-source-link');link.hidden=!safeURL(item.url);link.href=safeURL(item.url)||'#';Object.keys(fields).forEach(function(k){fields[k].value=item[k]||'';});history();renderContacts();updateRecipientHelp();sendSay('');showCurrentStatus();}
  function renderContacts(){var box=$('inquiry-contacts');box.replaceChildren();contactOptions.forEach(function(c){
    var row=text('div',''),b=text('button','Use '+c.name+' ('+c.email+')');b.type='button';b.className='quiet-button';
    b.addEventListener('click',function(){fields.recipient.value=c.email;updateRecipientHelp();say('Selected '+c.name+'. Save to retain this recipient; a changed recipient on a sent inquiry starts a separate draft.');});row.append(b);
    if(c.role)row.append(text('p',c.role));
    if(c.source_url){var link=text('a','Verify published contact ↗');link.href=c.source_url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);}
    if(c.verified_on)row.append(text('p','Contact source checked '+c.verified_on));box.append(row);
  });}
  function standard(source){return 'Hello,\n\nI am writing to ask about '+source.title+'.\n\nCould you direct me to the appropriate person for questions about this research or service, and explain whether there is a current assessment, referral or study inquiry route? Please clarify any relevant criteria and next steps.\n\n'+(fields.question.value.trim()?'My question: '+fields.question.value.trim()+'\n\n':'')+'If further clinical information is needed, please let me know the appropriate secure route for providing it.\n\nSource: '+(source.url||'Please confirm the official program information.')+'\n\nThank you,\n[Your name]';}
  function prepare(detail){var a=detail.story,r=detail.resource;contactOptions=sourceContacts(a,r);var title=a?a.title:r.name,url=a?(a.trial_url||a.url):r.url;
    var contactNote=contactOptions.length?(a&&a.contact_note?a.contact_note:'Published contact selected automatically. Check its role and linked source before sending. No contact has been made.'):'No verified public email is saved for this source. Open the original source to find its published contact or contact form; the recipient has been left blank.';
    var existing=entries.find(function(e){return e.url===url&&e.status!=='Closed';});
    window.dispatchEvent(new CustomEvent('rt-open-inquiries'));
    if(existing){if(a)existing.storyId=a.id;if(r)existing.resourceId=r.id;existing.contacts=contactOptions;existing.contactNote=contactNote;if(!existing.recipient&&existing.status==='Draft'&&contactOptions.length)existing.recipient=contactOptions[0].email;edit(existing);save('Draft saved automatically','',true);say('Opened your existing inquiry for this source to avoid duplicate outreach. Review the recipient before sending.');showRecipient();return;}
    var source={storyId:a?a.id:'',resourceId:r?r.id:'',contacts:contactOptions,title:title.slice(0,500),url:safeURL(url),source:((a?[a.title,a.url,a.evidence_level,a.quick_read,a.limitation,a.date_note].filter(Boolean).join('\n'):r.name+'\n'+r.url+'\n'+r.focus)+'\n'+(r?r.caution:'Contact and eligibility need checking in the original source.')+'\nPublished contacts: '+contactOptions.map(function(c){return c.name+' <'+c.email+'>'+ (c.source_url?' | '+c.source_url:'');}).join('; ')).slice(0,6000),contactNote:contactNote,recipient:contactOptions.length?contactOptions[0].email:'',subject:('Inquiry: '+title).slice(0,250),question:'',body:'',due:''};
    edit(source);active=null;draftSource=source;fields.body.value=standard(source);history();showCurrentStatus();save('Draft saved automatically','',true);say(contactOptions.length?'Recipient filled from the published contact. Review the email and draft below. Nothing has been sent. Open your exported inquiry log first if you contacted this team elsewhere.':contactNote);showRecipient();}
  function showRecipient(){requestAnimationFrame(function(){$('inquiry-start').scrollIntoView({block:'start'});$('inquiry-start').focus({preventScroll:true});});}
  window.addEventListener('rt-prepare-inquiry',function(e){if(e.detail&&(e.detail.story||e.detail.resource))prepare(e.detail);});
  function save(action,note,automatic){if(autoSaveTimer){clearTimeout(autoSaveTimer);autoSaveTimer=null;}if(!draftSource){say('Choose Email about this on a story or care resource first.');return null;}if(!automatic&&!form.reportValidity())return null;
    if(entries.length>=100&&!active){say('Export your log before starting another inquiry; this log supports 100 entries.');return null;}
    if(!automatic&&active&&active.history.length>=100){say('This inquiry has reached its 100-event history limit. Export the log.');return null;}
    var item=active,isNew=false;
    if(item&&item.status!=='Draft'&&['recipient','subject','body'].some(function(k){return item[k]!==fields[k].value.trim();})){
      if(entries.length>=100){say('Export the log before starting another draft; this log supports 100 emails.');return null;}item=null;active=null;
    }
    if(!item){item=Object.assign({},draftSource,{id:crypto.randomUUID(),created:new Date().toISOString(),status:'Draft',history:[]});entries.push(item);active=item;isNew=true;}
    Object.keys(fields).forEach(function(k){item[k]=fields[k].value.trim();});
    if(!automatic||isNew)item.history.push({at:new Date().toISOString(),action:action||'Draft saved',note:note||''});persist();renderList();history();showCurrentStatus();return item;}
  form.addEventListener('submit',function(e){e.preventDefault();if(save())say(remember.checked?'Inquiry saved in this browser.':'Inquiry saved for this visit. Export the log before leaving.');});
  remember.addEventListener('change',function(){
    try{localStorage.setItem(preferenceKey,remember.checked?'on':'off');if(!remember.checked)localStorage.removeItem(storageKey);}catch(e){storageOK=false;storageStatus('Your browser could not update the saving preference. Export your history to keep a copy.');return;}
    flushAutoSave();persist();say(remember.checked?'Automatic email saving is on and will stay on when you return.':'Private-session mode is on. The browser copy was removed; this tab keeps the current messages until you leave.');
  });
  $('inquiry-template').addEventListener('click',function(){if(draftSource){fields.body.value=standard(draftSource);save('Draft saved automatically','',true);say('Standard template placed in the editable draft. Save it to record the change.');}});
  $('inquiry-new').addEventListener('click',function(){flushAutoSave();var selection={};window.dispatchEvent(new CustomEvent('rt-current-inquiry-request',{detail:selection}));if(selection.selection){prepare(selection.selection);return;}var source={contacts:[],title:'General care inquiry',url:'',source:'General inquiry. Verify the recipient and program directly.',contactNote:'No story or care resource is selected. Use Email about this on a story or resource to fill its published contact, or enter an official public email here.',recipient:'',subject:'Care assessment inquiry',question:'',body:'',due:''};edit(source);active=null;draftSource=source;fields.body.value=standard(source);history();showCurrentStatus();save('Draft saved automatically','',true);say(source.contactNote);showRecipient();});
  $('inquiry-email').addEventListener('click',function(){if(!validEmail(fields.recipient.value.trim())){sendSay('Add a valid recipient email above first. If none is listed, use the official page to find its public contact.');fields.recipient.scrollIntoView({block:'center'});fields.recipient.focus({preventScroll:true});return;}var item=save('Email app opened (sending unconfirmed)');if(!item)return;window.location.href='mailto:'+encodeURIComponent(item.recipient)+'?subject='+encodeURIComponent(item.subject)+'&body='+encodeURIComponent(item.body);sendSay('Next: click Send in your email app. If no app opened, choose Copy email below and paste it into a new message in your usual email service.');});
  $('inquiry-copy').addEventListener('click',async function(){var item=save('Email copied (sending unconfirmed)');if(!item)return;try{await navigator.clipboard.writeText('To: '+item.recipient+'\nSubject: '+item.subject+'\n\n'+item.body);sendSay('Copied. Open your usual email service, start a new message, paste the recipient, subject and message, then click Send.');}catch(e){sendSay('Your browser blocked copying. Select and copy the recipient, subject and message above manually.');}});
  $('inquiry-sent').addEventListener('click',function(){if(!validEmail(fields.recipient.value.trim())){say('Enter a valid recipient first.');fields.recipient.focus();return;}var item=save('Draft saved before sent confirmation');if(item)recordSent(item);});
  $('inquiry-replied').addEventListener('click',function(){fields.due.value='';var item=save('Reply recorded by user',$('inquiry-reply').value.trim());if(item){item.status='Reply received';showCurrentStatus();$('inquiry-reply').value='';persist();renderList();say('Reply recorded and site follow-up date cleared. Remove any imported reminder from your calendar if no longer needed.');}});
  $('inquiry-close').addEventListener('click',function(){var item=save('Inquiry closed by user');if(item){item.status='Closed';showCurrentStatus();persist();renderList();say('Inquiry closed. Its history is retained. Calendar reminders must be removed in your calendar.');}});
  $('inquiry-add-note').addEventListener('click',function(){var note=$('inquiry-reply').value.trim();if(!note){say('Enter a reply or next-step note first.');return;}if(save('Note added',note)){$('inquiry-reply').value='';say('Note added to this inquiry’s history.');}});
  function download(name,data,type){var url=URL.createObjectURL(new Blob([data],{type:type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);}
  $('inquiry-export').addEventListener('click',function(){download('regeneration-inquiry-log.json',JSON.stringify({format:'regeneration-inquiries',version:1,exported_at:new Date().toISOString(),items:entries},null,2),'application/json');say('Inquiry log exported. It may contain personal information; keep and share it privately.');});
  $('inquiry-import').addEventListener('change',async function(){var file=this.files[0];if(!file)return;try{if(file.size>1500000)throw new Error('Choose an inquiry log smaller than 1.5 MB.');var data=JSON.parse(await file.text());if(data.format!=='regeneration-inquiries'||data.version!==1)throw new Error('Choose an exported Regeneration Times inquiry log.');var imported=clean(data.items),merged=entries.slice();imported.forEach(function(item){var existing=merged.find(function(x){return x.id===item.id;});if(existing&&JSON.stringify(existing)!==JSON.stringify(item))throw new Error('This log conflicts with an inquiry already open here. Your current log was kept.');if(!existing)merged.push(item);});if(merged.length>100)throw new Error('The merged log exceeds 100 inquiries.');entries=merged;persist();renderList();say('Inquiry log opened and merged. Existing entries were preserved.');}catch(e){say(e.message||'Could not open this log.');}this.value='';});
  $('inquiry-clear').addEventListener('click',function(){$('inquiry-clear-confirm').hidden=false;});
  $('inquiry-clear-no').addEventListener('click',function(){$('inquiry-clear-confirm').hidden=true;});
  $('inquiry-clear-yes').addEventListener('click',function(){try{localStorage.removeItem(storageKey);}catch(e){say('Could not clear the browser copy. Your log was kept.');return;}entries=[];active=null;draftSource=null;request=null;storageBlocked=false;if(autoSaveTimer){clearTimeout(autoSaveTimer);autoSaveTimer=null;}form.reset();form.hidden=true;$('inquiry-clear-confirm').hidden=true;persist();renderList();say('Inquiry log cleared from this page and browser. Downloaded copies and calendar events remain.');});
  function fold(line){var out=[];while(line.length>73){out.push(line.slice(0,73));line=' '+line.slice(73);}out.push(line);return out.join('\r\n');}
  function ics(value){return value.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
  $('inquiry-reminder').addEventListener('click',function(){if(!fields.due.value){say('Choose a follow-up date first.');return;}var item=save('Calendar reminder downloaded');if(!item)return;var data=[].concat(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Regeneration Times//Inquiries//EN','BEGIN:VEVENT','UID:'+item.id+'-'+item.due+'@regeneration-times','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART:'+item.due.replace(/-/g,'')+'T090000','DURATION:PT15M','SUMMARY:Follow up on research inquiry','DESCRIPTION:'+ics('Check whether a reply has arrived before following up.\n'+item.url),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Check research inquiry follow-up','END:VALARM','END:VEVENT','END:VCALENDAR']).map(fold).join('\r\n')+'\r\n';download('research-follow-up.ics',data,'text/calendar');say('Reminder downloaded for 9 am on the chosen date. Open/import it into your calendar to enable its notification. It will not detect replies or cancel itself.');});
  $('inquiry-ai').addEventListener('click',function(){if(!draftSource){say('Choose Email about this on a story or care resource first.');return;}request={type:'rt-inquiry-request',token:crypto.randomUUID(),source:draftSource.source,question:fields.question.value.trim(),recipient:fields.recipient.value.trim()};var selected=draftSource.storyId?'?article='+encodeURIComponent(draftSource.storyId):draftSource.resourceId?'?resource='+encodeURIComponent(draftSource.resourceId):'';popup=window.open(backend+'/inquiry-bridge'+selected,'rt-inquiry-ai','width=760,height=850');say(popup?'Review and consent in the private drafting window. Your journal stays here.':'The drafting window was blocked. Allow pop-ups for this site and click Draft with AI again.');});
  window.addEventListener('message',function(event){if(event.origin!==backend||!popup||event.source!==popup||!request)return;var d=event.data;if(d?.type==='rt-inquiry-ready'){popup.postMessage(request,backend);}if(d?.type==='rt-inquiry-result'&&d.token===request.token&&typeof d.draft==='string'&&d.draft.length<=6000){if(!draftSource||request.source!==draftSource.source||request.recipient!==fields.recipient.value.trim()||request.question!==fields.question.value.trim()){request=null;say('The inquiry changed while AI was drafting. Your current text was kept; request another draft for this inquiry.');return;}fields.body.value=d.draft;popup.postMessage({type:'rt-inquiry-accepted',token:request.token},backend);request=null;save('AI draft returned for review');say('AI draft returned. Review the message, then choose Open email to send.');$('inquiry-body').scrollIntoView({block:'start'});$('inquiry-body').focus({preventScroll:true});}});
  window.addEventListener('pagehide',flushAutoSave);
  window.addEventListener('beforeunload',function(e){flushAutoSave();if(entries.length&&(!remember.checked||!storageOK))e.preventDefault();});
  renderList();persist();if(window.location.hash==='#my-emails')openEmailHistory();
})();



