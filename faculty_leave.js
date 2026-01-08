import { auth, db, collection, addDoc, serverTimestamp } from './firebase-config.js';

async function submitLeave(event) {
  event.preventDefault();

  const user = auth.currentUser;
  if(!user) return alert("Login first!");

  const leaveType = document.getElementById("leaveType").value;
  const reason = document.getElementById("reason").value;

  let date=null, fromDate=null, toDate=null, periods=[], status='pending';

  if(leaveType==='period'){
    date = document.getElementById("leaveDate").value;
    document.querySelectorAll(".period-grid input:checked").forEach(cb=>{
      periods.push(Number(cb.value));
    });
    if(periods.length===0) return alert("Select at least one period");
  } else if(leaveType==='full'){
    fromDate = document.getElementById("fromDate").value;
    toDate = document.getElementById("toDate").value;
    if(!fromDate || !toDate) return alert("Select both dates");
  } else return alert("Select leave type");

  // Save leave request to Firestore (HOD will fetch this)
  await addDoc(collection(db, "leave_requests"), {
    facultyId: user.uid,
    leaveType,
    date,
    fromDate,
    toDate,
    periods,
    reason,
    status, // always 'pending'
    createdAt: serverTimestamp(),
    sentTo:"hod"
  });

  alert("Leave request sent to HOD successfully!");

  // Reset form
  document.getElementById("leaveForm").reset();
  document.getElementById("fullLeave").classList.add("hidden");
  document.getElementById("periodLeave").classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", ()=>{
  document.getElementById("leaveForm").addEventListener("submit", submitLeave);
});