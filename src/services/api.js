const API = 'http://localhost:3000/api';

const cabeceras = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});
const get = (ruta) => fetch(`${API}${ruta}`, { headers: cabeceras() }).then(r => r.json());
const enviar = (ruta, metodo, datos) =>
  fetch(`${API}${ruta}`, {
    method: metodo,
    headers: cabeceras(),
    body: datos ? JSON.stringify(datos) : undefined,
  }).then(r => r.json());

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

export const getMisComunicados = () => get('/panel/comunicados');
export const crearComunicado = (datos) => enviar('/comunicados', 'POST', datos);
export const borrarComunicado = (id) => enviar(`/comunicados/${id}`, 'DELETE');

export const getUsuarios = () => get('/usuarios');
export const crearUsuario = (datos) => enviar('/usuarios', 'POST', datos);
export const cambiarActivo = (id) => enviar(`/usuarios/${id}/activo`, 'PATCH');
export const cambiarVoceria = (id, id_voceria) =>
  enviar(`/usuarios/${id}/voceria`, 'PATCH', { id_voceria });

export const getCalles = () => get('/calles');
export const crearCalle = (datos) => enviar('/calles', 'POST', datos);
export const getViviendas = (calle) => get(`/censo/viviendas?calle=${calle || ''}`);
export const crearVivienda = (datos) => enviar('/censo/viviendas', 'POST', datos);
export const getHabitantes = (vivienda) => get(`/censo/habitantes?vivienda=${vivienda}`);
export const crearHabitante = (datos) => enviar('/censo/habitantes', 'POST', datos);
export const getServicios = (vivienda) => get(`/servicios?vivienda=${vivienda}`);
export const crearServicio = (datos) => enviar('/servicios', 'POST', datos);
export const getNecesidades = (vivienda) => get(`/necesidades?vivienda=${vivienda}`);
export const crearNecesidad = (datos) => enviar('/necesidades', 'POST', datos);
export const cambiarEstadoNecesidad = (id) => enviar(`/necesidades/${id}/estado`, 'PATCH');
export const getDashboard = () => get('/dashboard');
export const getAvisos = () => fetch(`${API}/avisos`).then(r => r.json());
export const cambiarMiClave = (actual, nueva) =>
  enviar('/cuenta/clave', 'PATCH', { actual, nueva });
export const restablecerClave = (id, nueva) =>
  enviar(`/usuarios/${id}/clave`, 'PATCH', { nueva });
export const enviarPostulacion = (datos) =>
  fetch(`${API}/postulaciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }).then(r => r.json());

export const consultarPostulacion = (cedula) =>
  fetch(`${API}/postulaciones/estado?cedula=${encodeURIComponent(cedula)}`)
    .then(r => r.json());

export const getPostulaciones = () => get('/postulaciones');
export const aprobarPostulacion = (id) => enviar(`/postulaciones/${id}/aprobar`, 'PATCH');
export const rechazarPostulacion = (id, respuesta) =>
  enviar(`/postulaciones/${id}/rechazar`, 'PATCH', { respuesta });

