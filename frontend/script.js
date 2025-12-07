async function registerUser(event){
    event.preventDefault();
    const username = document.getElementById('username').value;
    const nombre = document.getElementById('nombre').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch('http://localhost:3000/api/auth/register',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ username, nombre, email, password })
    });
    const data = await res.json();
    alert(data.message);
    window.location.href='index.html';
}

async function loginUser(event){
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch('http://localhost:3000/api/auth/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if(data.error) alert(data.error);
    else {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href='dashboard.html';
    }
}

function logout(){
    localStorage.removeItem('user');
    window.location.href='index.html';
}
