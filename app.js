// =================== Notifications ===================
function showNotification(message,type="info"){
    let notif=document.createElement("div");
    notif.innerText=message;
    notif.style.position="fixed"; notif.style.bottom="20px"; notif.style.right="20px";
    notif.style.padding="15px 20px"; notif.style.borderRadius="5px"; notif.style.color="white";
    notif.style.zIndex=1000; notif.style.boxShadow="0 0 10px rgba(0,0,0,0.3)"; notif.style.opacity=1;
    notif.style.transition="opacity 0.5s ease";
    notif.style.backgroundColor= type==="success"? "#4CAF50": type==="error"? "#f44336":"#2196F3";
    document.body.appendChild(notif);
    setTimeout(()=>{ notif.style.opacity=0; setTimeout(()=>notif.remove(),500);},2500);
}

// =================== Login ===================
function login(){
    let username=document.getElementById("username").value.trim();
    let password=document.getElementById("password").value.trim();
    let role=document.getElementById("role").value;
    if(!username||!password||!role){document.getElementById("loginResult").innerText="Fill all fields"; return;}
    let users=JSON.parse(localStorage.getItem("users"))||[];
    let user=users.find(u=>u.username===username&&u.password===password&&u.role===role);
    if(!user){document.getElementById("loginResult").innerText="Invalid credentials"; return;}
    localStorage.setItem("loggedInUser",username);
    window.location.href=role==="student"?"student.html":"coach.html";
}

// =================== Signup ===================
function signup(){
    let username=document.getElementById("signupUsername").value.trim();
    let password=document.getElementById("signupPassword").value.trim();
    let role=document.getElementById("signupRole").value;
    let packageMonths=parseInt(document.getElementById("packageMonths").value)||3;
    let batch=document.getElementById("batch").value||"morning";
    let classesPerWeek=parseInt(document.getElementById("classesPerWeek").value)||3;
    if(!username||!password||!role){document.getElementById("signupResult").innerText="Fill all fields"; return;}
    let users=JSON.parse(localStorage.getItem("users"))||[];
    if(users.find(u=>u.username===username)){document.getElementById("signupResult").innerText="Username exists"; return;}
    users.push({username,password,role,packageMonths,batch,classesPerWeek});
    localStorage.setItem("users",JSON.stringify(users));
    document.getElementById("signupResult").innerText="Account created!";
    showNotification("Account created","success");
}

// =================== Password Reset ===================
function resetPassword(){
    let username=document.getElementById("forgotUsername").value.trim();
    let newPass=document.getElementById("newPassword").value.trim();
    if(!username||!newPass){document.getElementById("forgotResult").innerText="Fill all fields"; return;}
    let users=JSON.parse(localStorage.getItem("users"))||[];
    let user=users.find(u=>u.username===username);
    if(!user){document.getElementById("forgotResult").innerText="Username not found"; return;}
    user.password=newPass;
    localStorage.setItem("users",JSON.stringify(users));
    document.getElementById("forgotResult").innerText="Password reset successful!";
    showNotification("Password reset","success");
}

// =================== Profile Upload ===================
function uploadProfile(event){
    let reader=new FileReader();
    reader.onload=function(){localStorage.setItem("profilePic",reader.result); document.getElementById("profileImg").src=reader.result; showNotification("Profile updated","success");}
    reader.readAsDataURL(event.target.files[0]);
}

// =================== Classes Left ===================
function totalClassesInPackage(username){
    let users=JSON.parse(localStorage.getItem("users"))||[];
    let s=users.find(u=>u.username===username); if(!s) return 0;
    let totalWeeks=s.packageMonths*4;
    return s.classesPerWeek*totalWeeks;
}
function calculateClassesLeft(username){
    let updates=JSON.parse(localStorage.getItem("updates"))||[];
    let attended=updates.filter(u=>u.student===username).length;
    let total=totalClassesInPackage(username);
    return Math.max(total-attended,0);
}

// =================== Upcoming Classes ===================
function generateClassDates(username){
    let users=JSON.parse(localStorage.getItem("users"))||[];
    let student=users.find(u=>u.username===username); if(!student) return [];
    let startDate=new Date();
    let totalWeeks=student.packageMonths*4;
    let classesPerWeek=student.classesPerWeek||3;
    let batchTimes=student.batch==="morning"?["5-6","6-7","7-8","8-9"]:["4-5","5-6","6-7"];
    let schedule=[]; let classCount=0; let currentDate=new Date(startDate);
    while(classCount<totalWeeks*classesPerWeek){
        for(let i=0;i<batchTimes.length&&classCount<totalWeeks*classesPerWeek;i++){
            schedule.push({date:new Date(currentDate),time:batchTimes[i]});
            classCount++;
        }
        currentDate.setDate(currentDate.getDate()+1);
    }
    return schedule;
}
function showUpcomingClasses(){
    let username=localStorage.getItem("loggedInUser");
    let schedule=generateClassDates(username);
    let attended=JSON.parse(localStorage.getItem("updates"))||[];
    let nextClasses=schedule.filter(cls=>!attended.find(a=> new Date(a.date).toDateString()===cls.date.toDateString())).slice(0,5);
    let ul=document.getElementById("upcomingClasses"); ul.innerHTML="";
    nextClasses.forEach(c=>{let li=document.createElement("li"); li.innerText=`${c.date.toLocaleDateString()} - ${c.time}`; ul.appendChild(li);});
}

// =================== Student Dashboard ===================
// On page load
window.onload = function() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) {
        window.location.href = "index.html"; // redirect if not logged in
        return;
    }

    document.getElementById("name").value = username;

    showAttendanceHistory();
    showAttendanceChart();
    calculateClassesLeft();
};

// Show attendance history table
function showAttendanceHistory() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) return;

    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let studentUpdates = updates.filter(u => u.student === username || u.student === "all");

    let tbody = document.getElementById("attendanceTable").querySelector("tbody");
    tbody.innerHTML = "";

    studentUpdates.forEach(u => {
        let tr = document.createElement("tr");

        // Date
        let tdDate = document.createElement("td");
        tdDate.innerText = new Date(u.date).toLocaleDateString();
        tr.appendChild(tdDate);

        // Attendance
        let tdAttendance = document.createElement("td");
        tdAttendance.innerText = u.attendance || "-";
        if (u.attendance === "Present") tdAttendance.style.color = "green";
        if (u.attendance === "Absent") tdAttendance.style.color = "red";
        tr.appendChild(tdAttendance);

        // Announcement
        let tdUpdate = document.createElement("td");
        tdUpdate.innerText = u.message || "-";
        tr.appendChild(tdUpdate);

        tbody.appendChild(tr);
    });
}

// Show attendance chart
function showAttendanceChart() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) return;

    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let studentUpdates = updates.filter(u => u.student === username);

    let labels = studentUpdates.map(u => new Date(u.date).toLocaleDateString());
    let data = studentUpdates.map(u => u.attendance === "Present" ? 1 : 0);

    let ctx = document.getElementById("attendanceChart").getContext("2d");

    // Destroy previous chart if exists
    if (window.attendanceChartInstance) {
        window.attendanceChartInstance.destroy();
    }

    window.attendanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Attendance (1=Present, 0=Absent)',
                data: data,
                backgroundColor: data.map(val => val ? 'green' : 'red')
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}

// Show announcements
function showAnnouncements() {
    let announcements = JSON.parse(localStorage.getItem("announcements")) || [];
    let card = document.getElementById("updatesCard");
    if (announcements.length === 0) {
        card.innerHTML = "<p>No announcements yet.</p>";
        return;
    }

    card.innerHTML = "<h3>Announcements</h3><ul>" +
        announcements.map(a => `<li>${a.message} <small>(${new Date(a.date).toLocaleDateString()})</small></li>`).join("") +
        "</ul>";
}

// Calculate classes left based on Present days
function calculateClassesLeft() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) return;

    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let studentUpdates = updates.filter(u => u.student === username);

    // Assume total classes in package, e.g., 36
    let totalClasses = 36;

    let attendedClasses = studentUpdates.filter(u => u.attendance === "Present").length;
    let remaining = totalClasses - attendedClasses;

    document.getElementById("classesLeft").value = remaining >= 0 ? remaining : 0;
}

// =================== Coach Dashboard ===================
// Populate student table
// Display all students in the table
function showAllStudents() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let students = users.filter(u => u.role === "student");

    let tbody = document.getElementById("studentsTable").querySelector("tbody");
    tbody.innerHTML = "";

    students.forEach(s => {
        let tr = document.createElement("tr");

        // Student Name
        let tdName = document.createElement("td");
        tdName.innerText = s.username;
        tr.appendChild(tdName);

        // Attendance select
        let tdAttendance = document.createElement("td");
        let select = document.createElement("select");
        select.innerHTML = `
            <option value="">--Select--</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
        `;
        tdAttendance.appendChild(select);
        tr.appendChild(tdAttendance);

        // Action (save for individual student if needed)
        let tdAction = document.createElement("td");
        let btn = document.createElement("button");
        btn.innerText = "Save";
        btn.onclick = function() {
            saveAttendance(s.username, select.value);
        };
        tdAction.appendChild(btn);
        tr.appendChild(tdAction);

        tbody.appendChild(tr);
    });
}

// Save attendance for single student
function saveAttendance(studentName, attendance) {
    if (!attendance) {
        alert("Please select attendance!");
        return;
    }

    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    updates.push({ student: studentName, attendance: attendance, message: "", date: new Date() });
    localStorage.setItem("updates", JSON.stringify(updates));

    document.getElementById("coachCard").innerHTML = `<p>Attendance saved for ${studentName}</p>`;
}

// Save all students attendance (bulk)
function saveAllAttendance() {
    let tbody = document.getElementById("studentsTable").querySelector("tbody");
    let rows = Array.from(tbody.querySelectorAll("tr"));
    let updates = JSON.parse(localStorage.getItem("updates")) || [];

    rows.forEach(row => {
        let studentName = row.cells[0].innerText;
        let attendance = row.cells[1].querySelector("select").value;

        if (!attendance) {
            alert(`Please select attendance for ${studentName}`);
            return;
        }

        updates.push({ student: studentName, attendance: attendance, message: "", date: new Date() });
    });

    localStorage.setItem("updates", JSON.stringify(updates));
    document.getElementById("coachCard").innerHTML = `<p>All attendance saved!</p>`;
}

// Post an announcement
function postAnnouncement() {
    let msg = document.getElementById("announcementText").value.trim();
    if (!msg) return;

    let announcements = JSON.parse(localStorage.getItem("announcements")) || [];
    announcements.push({ message: msg, date: new Date() });
    localStorage.setItem("announcements", JSON.stringify(announcements));

    document.getElementById("coachCard").innerHTML = `<p>Announcement posted!</p>`;
    document.getElementById("announcementText").value = "";
}

// Initialize coach dashboard
window.onload = function() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) window.location.href = "index.html";

    let users = JSON.parse(localStorage.getItem("users")) || [];
    let currentUser = users.find(u => u.username === username && u.role === "coach");
    if (!currentUser) window.location.href = "index.html"; // block non-coach

    showAllStudents();
};


// =================== Toggle password ===================
function togglePassword(id){
    let x=document.getElementById(id); x.type = x.type==="password"?"text":"password";
}function toggleStudentFields() {
    let role = document.getElementById("signupRole").value;
    let fields = document.getElementById("studentFields");
    if(role === "student") fields.style.display = "block";
    else fields.style.display = "none";
}function logout() {
    localStorage.removeItem("loggedInUser"); // remove logged in user
    showNotification("Logged out successfully", "success"); // optional notification
    window.location.href = "index.html"; // redirect to login page
}function showAllStudents() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let students = users.filter(u => u.role === "student"); // get only students
    let tbody = document.getElementById("studentsTable").querySelector("tbody");
    tbody.innerHTML = ""; // clear previous rows

    let updates = JSON.parse(localStorage.getItem("updates")) || [];

    students.forEach(student => {
        let tr = document.createElement("tr");

        // Student name
        let tdName = document.createElement("td");
        tdName.innerText = student.username;
        tr.appendChild(tdName);

        // Attendance select
        let tdAttendance = document.createElement("td");
        let select = document.createElement("select");
        select.innerHTML = `
            <option value="">--Select--</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
        `;
        // Preselect latest attendance if exists
        let studentUpdates = updates.filter(u => u.student === student.username);
        if(studentUpdates.length) select.value = studentUpdates[studentUpdates.length-1].attendance;
        tdAttendance.appendChild(select);
        tr.appendChild(tdAttendance);

        // Optional announcement
        let tdUpdate = document.createElement("td");
        let input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Optional update";
        if(studentUpdates.length) input.value = studentUpdates[studentUpdates.length-1].message;
        tdUpdate.appendChild(input);
        tr.appendChild(tdUpdate);

        // Save button
        let tdAction = document.createElement("td");
        let btn = document.createElement("button");
        btn.innerText = "Save";
        btn.onclick = function() {
            if(!select.value) {
                alert("Attendance is mandatory!");
                return;
            }
            updates.push({student: student.username, attendance: select.value, message: input.value, date: new Date()});
            localStorage.setItem("updates", JSON.stringify(updates));
            alert(`Attendance saved for ${student.username}`);
            showAllStudents(); // refresh table
        };
        tdAction.appendChild(btn);
        tr.appendChild(tdAction);

        tbody.appendChild(tr);
    });
}

// Call this on page load
window.onload = function() {
    showAllStudents();
};// Populate student table for attendance
function showAllStudents() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let students = users.filter(u => u.role === "student");
    let tbody = document.getElementById("studentsTable").querySelector("tbody");
    tbody.innerHTML = "";

    students.forEach(student => {
        let tr = document.createElement("tr");

        // Student Name
        let tdName = document.createElement("td");
        tdName.innerText = student.username;
        tr.appendChild(tdName);

        // Attendance select
        let tdAttendance = document.createElement("td");
        let select = document.createElement("select");
        select.innerHTML = `
            <option value="">--Select--</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
        `;
        tdAttendance.appendChild(select);
        tr.appendChild(tdAttendance);

        tr.dataset.student = student.username; // store student name in row
        tbody.appendChild(tr);
    });
}

// Save all attendance at once
function saveAllAttendance() {
    let rows = document.querySelectorAll("#studentsTable tbody tr");
    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let incomplete = false;

    rows.forEach(row => {
        let studentName = row.dataset.student;
        let attendance = row.querySelector("select").value;

        if (!attendance) {
            incomplete = true; // someone not marked
            return;
        }

        updates.push({student: studentName, attendance: attendance, message: "", date: new Date()});
    });

    if (incomplete) {
        alert("Please mark attendance for all students before saving!");
        return;
    }

    localStorage.setItem("updates", JSON.stringify(updates));
    alert("All attendance recorded successfully!");
}

// Post announcement separately
function postAnnouncement() {
    let text = document.getElementById("announcementText").value.trim();
    if (!text) {
        alert("Write something to post!");
        return;
    }

    let announcements = JSON.parse(localStorage.getItem("announcements")) || [];
    announcements.push({message: text, date: new Date()});
    localStorage.setItem("announcements", JSON.stringify(announcements));

    document.getElementById("announcementText").value = "";
    alert("Announcement posted!");
}
function showAttendanceChart() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) return;

    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let studentUpdates = updates.filter(u => u.student === username);

    let labels = studentUpdates.map(u => new Date(u.date).toLocaleDateString());
    let data = studentUpdates.map(u => u.attendance === "Present" ? 1 : 0);

    let ctx = document.getElementById("attendanceChart").getContext("2d");
    
    // Destroy previous chart if exists
    if(window.attendanceChartInstance) {
        window.attendanceChartInstance.destroy();
    }

    window.attendanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Attendance (1=Present, 0=Absent)',
                data: data,
                backgroundColor: data.map(val => val ? 'green' : 'red')
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}window.onload = function() {
    let username = localStorage.getItem("loggedInUser");
    if (username) {
        document.getElementById("name").value = username;
    }
    showAttendanceHistory();
    showAttendanceChart(); // <-- this will render the chart
};function calculateClassesLeft() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) return;

    // Get student info
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let student = users.find(u => u.username === username);

    if (!student) return;

    // Calculate total classes based on package duration and classes per week
    // Assume 4 weeks per month
    let totalClasses = student.packageMonths * 4 * student.classesPerWeek;

    // Count attended classes
    let updates = JSON.parse(localStorage.getItem("updates")) || [];
    let attended = updates.filter(u => u.student === username && u.attendance === "Present").length;

    let remaining = totalClasses - attended;
    document.getElementById("classesLeft").value = remaining >= 0 ? remaining : 0;
}

window.onload = function() {
    let username = localStorage.getItem("loggedInUser");
    if (!username) {
        window.location.href = "index.html";
        return;
    }

    document.getElementById("name").value = username;

    showAttendanceHistory();
    showAttendanceChart();
    calculateClassesLeft();
};