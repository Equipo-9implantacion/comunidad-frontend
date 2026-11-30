const API = 'http://localhost:3000/api';

const cabeceras = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

export const getVocerias = () => fetch(`${API}/vocerias`).then(r => r.json());

export const getComunicados = (voceria) =>
  fetch(voceria ? `${API}/comunicados?voceria=${voceria}` : `${API}/comunicados`)
    .then(r => r.json());

export const login = (usuario, clave) =>
  fetch(`${API}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, clave }),
  }).then(r => r.json());

export const getMisComunicados = () =>
  fetch(`${API}/panel/comunicados`, { headers: cabeceras() }).then(r => r.json());

export const crearComunicado = (datos) =>
  fetch(`${API}/comunicados`, {
    method: 'POST',
    headers: cabeceras(),
    body: JSON.stringify(datos),
  }).then(r => r.json());

export const borrarComunicado = (id) =>
  fetch(`${API}/comunicados/${id}`, { method: 'DELETE', headers: cabeceras() })
    .then(r => r.json());

// ===== Usuarios (solo admin) =====
export const getUsuarios = () =>
  fetch(`${API}/usuarios`, { headers: cabeceras() }).then(r => r.json());

export const crearUsuario = (datos) =>
  fetch(`${API}/usuarios`, {
    method: 'POST',
    headers: cabeceras(),
    body: JSON.stringify(datos),
  }).then(r => r.json());

export const cambiarActivo = (id) =>
  fetch(`${API}/usuarios/${id}/activo`, { method: 'PATCH', headers: cabeceras() })
    .then(r => r.json());

export const cambiarVoceria = (id, id_voceria) =>
  fetch(`${API}/usuarios/${id}/voceria`, {
    method: 'PATCH',
    headers: cabeceras(),
    body: JSON.stringify({ id_voceria }),
  }).then(r => r.json());