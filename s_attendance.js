function generateDays() {
    const numDays = parseInt(document.getElementById('numDays').value);
    const periodsPerDay = parseInt(document.getElementById('periodsPerDay').value);
    const container = document.getElementById('futureDays');
    container.innerHTML = ''; // clear previous

    if(isNaN(numDays) || numDays < 1 || numDays > 30) {
        alert("Enter a valid number of days (1-30)");
        return;
    }
    if(isNaN(periodsPerDay) || periodsPerDay < 1 || periodsPerDay > 10) {
        alert("Enter a valid number of periods per day (1-10)");
        return;
    }

    for(let day = 1; day <= numDays; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('day');
        dayDiv.innerHTML = `
            <strong>Day ${day}:</strong> 
            Periods you will be absent: <input type="number" min="0" max="${periodsPerDay}" class="day${day}" value="0">
        `;
        container.appendChild(dayDiv);
    }
}

function predictAttendance() {
    let total = parseInt(document.getElementById('totalClasses').value);
    let attended = parseInt(document.getElementById('attendedClasses').value);
    const periodsPerDay = parseInt(document.getElementById('periodsPerDay').value);
    const numDays = parseInt(document.getElementById('numDays').value);

    if(isNaN(total) || isNaN(attended) || total < 0 || attended < 0 || attended > total) {
        alert("Please enter valid numbers for current attendance!");
        return;
    }

    let resultsContainer = document.getElementById('result');
    resultsContainer.innerHTML = '';
    let currentTotal = total;
    let currentAttended = attended;

    for(let day = 1; day <= numDays; day++) {
        const absentInput = document.querySelector(`.day${day}`);
        let absent = parseInt(absentInput.value);

        if(isNaN(absent) || absent < 0 || absent > periodsPerDay) {
            alert(`Enter valid absent periods for Day ${day}`);
            return;
        }

        let attendedInDay = periodsPerDay - absent;
        currentTotal += periodsPerDay;
        currentAttended += attendedInDay;

        let predicted = (currentAttended / currentTotal) * 100;

        const box = document.createElement('div');
        box.classList.add('attendanceBox');
        box.textContent = `Day ${day}: ${predicted.toFixed(2)}%`;
        box.style.backgroundColor = predicted < 75 ? 'red' : 'green';

        resultsContainer.appendChild(box);
    }
}