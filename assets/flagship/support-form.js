(()=>{"use strict";
for(const form of document.querySelectorAll(".site-feedback")){
 const status=form.querySelector("[role=status]"),button=form.querySelector("[type=submit]");
 form.addEventListener("submit",async event=>{
  event.preventDefault();button.disabled=true;status.textContent="Sending…";
  try{const response=await fetch(form.action,{method:"POST",body:new FormData(form),headers:{"Accept":"application/json"}});if(!response.ok)throw Error();form.reset();status.textContent="Thank you. Your message has been sent."}
  catch{status.textContent="Your message could not be sent. Please check your connection and try again."}
  finally{button.disabled=false}
 });
}
})();
