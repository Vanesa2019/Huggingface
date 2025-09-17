// app.js - frontend simple que consume la API
const API = 'http://localhost:3000/api/users';

const userForm = document.getElementById('userForm');
const usersTableBody = document.querySelector('#usersTable tbody');
const nombreInput = document.getElementById('nombre');
const correoInput = document.getElementById('correo');
const passwordInput = document.getElementById('password');
const userIdInput = document.getElementById('userId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

async function fetchUsers() {
  const res = await fetch(API);
  const users = await res.json();
  usersTableBody.innerHTML = '';
  users.forEach(u => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${u.id}</td>
      <td>${u.nombre}</td>
      <td>${u.correo}</td>
      <td class="actions">
        <button class="edit" data-id="${u.id}">Editar</button>
        <button class="delete" data-id="${u.id}">Eliminar</button>
      </td>
    `;
    usersTableBody.appendChild(tr);
  });
}

userForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nombre = nombreInput.value.trim();
  const correo = correoInput.value.trim();
  const password = passwordInput.value;

  const id = userIdInput.value;
  if (!nombre || !correo) return alert('Completa los campos');

  try {
    if (id) {
      // actualizar - si campo contraseña vacío, no enviar password
      const body = password ? { nombre, correo, password } : { nombre, correo };
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        resetForm();
        fetchUsers();
        alert('Usuario actualizado');
      } else alert(data.error || 'Error');
    } else {
      // crear
      if (!password) return alert('La contraseña es requerida para crear usuario');
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ nombre, correo, password })
      });
      const data = await res.json();
      if (res.ok) {
        resetForm();
        fetchUsers();
        alert('Usuario creado');
      } else alert(data.error || 'Error');
    }
  } catch (err) {
    console.error(err);
    alert('Error de conexión');
  }
});

function resetForm() {
  nombreInput.value = '';
  correoInput.value = '';
  passwordInput.value = '';
  userIdInput.value = '';
  submitBtn.textContent = 'Crear usuario';
  cancelBtn.style.display = 'none';
}

usersTableBody.addEventListener('click', async (e) => {
  if (e.target.classList.contains('edit')) {
    const id = e.target.dataset.id;
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) return alert('No se pudo obtener usuario');
    const user = await res.json();
    userIdInput.value = user.id;
    nombreInput.value = user.nombre;
    correoInput.value = user.correo;
    passwordInput.value = '';
    submitBtn.textContent = 'Actualizar usuario';
    cancelBtn.style.display = 'inline-block';
  } else if (e.target.classList.contains('delete')) {
    if (!confirm('¿Eliminar usuario?')) return;
    const id = e.target.dataset.id;
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      alert('Usuario eliminado');
      fetchUsers();
    } else alert(data.error || 'Error');
  }
});

cancelBtn.addEventListener('click', resetForm);

// inicializar
fetchUsers();
