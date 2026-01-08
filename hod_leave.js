import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

/* FIREBASE CONFIG */
const firebaseConfig = {
  apiKey: "AIzaSyBGseJczu1H9VaICvKOaLk1yB-ib697Wwc",
  authDomain: "edutrack-657ba.firebaseapp.com",
  projectId: "edutrack-657ba",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const leaveListEl = document.getElementById('requestList');

function showNotification(title, body) {
  if (window.Notification && Notification.permission === 'granted') {
    new Notification(title, { body });
  } else if (window.Notification && Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') new Notification(title, { body });
      else alert(body);
    });
  } else {
    alert(body);
  }
}

const q = query(
  collection(db, 'leave_requests'),
  where('sentTo', '==', 'hod'),
  where('status', '==', 'pending')
);

// Real-time listener
onSnapshot(q, snapshot => {
  leaveListEl.innerHTML = '';
  if (snapshot.empty) {
    leaveListEl.innerHTML = '<p>No pending leave requests</p>';
    return;
  }

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    const card = document.createElement('div');
    card.className = 'request-card';
    card.innerHTML = `
      <h4>Faculty: ${d.facultyName || d.facultyId}</h4>
      <p><b>Type:</b> ${d.leaveType === 'period' ? 'Period-wise' : 'Full Day'}</p>
      ${d.leaveType === 'period' ? `<p><b>Date:</b>${d.date}</p><p><b>Periods:</b>${(d.periods||[]).join(', ')}</p>` : `<p><b>From:</b>${d.fromDate}</p><p><b>To:</b>${d.toDate}</p>`}
      <p><b>Reason:</b> ${d.reason}</p>
      <div class="action-buttons">
        <button class="approve" data-id="${docSnap.id}">Approve</button>
        <button class="reject" data-id="${docSnap.id}">Reject</button>
      </div>
    `;

    leaveListEl.appendChild(card);
  });

  // show popup for newly added docs
  snapshot.docChanges().forEach(change => {
    if (change.type === 'added') {
      const d = change.doc.data();
      showNotification('New Leave Request', `${d.facultyName || d.facultyId} requested ${d.leaveType} leave`);
    }
  });

  // wire up buttons (delegation would be nicer, but keep simple)
  leaveListEl.querySelectorAll('.approve').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-id');
      await updateDoc(doc(db, 'leave_requests', id), { status: 'approved' });
      alert('Leave Approved');
    };
  });

  leaveListEl.querySelectorAll('.reject').forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-id');
      await updateDoc(doc(db, 'leave_requests', id), { status: 'rejected' });
      alert('Leave Rejected');
    };
  });
});