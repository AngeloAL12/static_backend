
// Esto es la hoja de calculo
// Funciona
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRyn8G72YGX6GP9Dk54cTcN6fHDBRjB9lX2rcFQ2QI-QhbGOxtW9rTGnnKx5tTpCByXTDDHHloyZLgy/pub?output=csv';

let lang = localStorage.getItem('lang') || 'es';
let posts = [];

// Utilidades
// Funciona
function esVerdadero(valor) {
  if (!valor) return false;
  const v = valor.toString().toLowerCase();
  return v === 'true' || v === 'verdadero';
}

function getParam(param) {
  return new URLSearchParams(window.location.search).get(param);
}

// Traducción UI
// Funciona
async function traducirUI(idioma) {
  const res = await fetch(`../lang/${idioma}.json`);
  const data = await res.json();

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (data[key]) el.innerHTML = data[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (data[key]) el.setAttribute('placeholder', data[key]);
  });

  document.title = data['titulo_pagina'];

  return data; 
}

async function cambiarIdioma(nuevoIdioma) {
  lang = nuevoIdioma;
  localStorage.setItem('lang', lang);
  const traduccion = await traducirUI(lang);

  if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    mostrarPosts();
    mostrarVisitas(traduccion); 
  } else if (window.location.pathname.includes('post.html')) {
    mostrarPostDetalle();
  }
}

// Cargar datos
// Funciona
function cargarCSV(callback) {
  fetch(SHEET_CSV_URL)
    .then(res => res.text())
    .then(csv => {
      const data = Papa.parse(csv, { header: true, skipEmptyLines: true }).data;
      posts = data.filter(p => esVerdadero(p.visible));
      callback(posts);
    })
    .catch(err => console.error('Error cargando datos:', err));
}

// Mostrar posts en index
// Funciona
function mostrarPosts() {
  const contenedor = document.getElementById('blog');
  const filtro = document.getElementById('buscador')?.value.toLowerCase() || '';
  contenedor.innerHTML = '';

  const filtrados = posts.filter(post => {
    const titulo = (post[`titulo_${lang}`] || '').toLowerCase();
    const resumen = (post[`resumen_${lang}`] || '').toLowerCase();
    const contenido = (post[`contenido_${lang}`] || '').toLowerCase();
    return titulo.includes(filtro) || resumen.includes(filtro) || contenido.includes(filtro);
  });

  if (filtrados.length === 0) {
    contenedor.innerHTML = '<p>No hay posts visibles.</p>';
    return;
  }

  filtrados.forEach(post => {
    const titulo = post[`titulo_${lang}`] || 'Sin título';
    const resumen = post[`resumen_${lang}`] || '';
    const imagen = post.imagen || '';
    const fecha = post.fecha || '';

    contenedor.innerHTML += `
      <article>
        <h3><a href="post.html?id=${post.id}">${titulo}</a></h3>
        ${imagen ? `<img src="${imagen}" style="max-width:300px;">` : ''}
        <p>${resumen}</p>
        <small>${fecha}</small>
      </article>
    `;
  });
}

// Mostrar post individual en post.html
// Funciona
function mostrarPostDetalle() {
  const contenedor = document.getElementById('post');
  const id = getParam('id');
  const post = posts.find(p => p.id === id);

  if (!post) {
    contenedor.innerHTML = '<p>Post no encontrado.</p>';
    return;
  }

  const titulo = post[`titulo_${lang}`] || 'Sin título';
  const contenido = post[`contenido_${lang}`] || '';
  const imagen = post.imagen || '';
  const fecha = post.fecha || '';

  contenedor.innerHTML = `
    <h1>${titulo}</h1>
    ${imagen ? `<img src="${imagen}" style="max-width:600px;">` : ''}
    <p><em>${fecha}</em></p>
    <div>${contenido}</div>
  `;
}

// Inicializador
// Funciona
document.addEventListener('DOMContentLoaded', async () => {
  const traduccion = await traducirUI(lang);
  await mostrarVisitas(traduccion);

  if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    cargarCSV(() => {
      mostrarPosts();
      document.getElementById('buscador')?.addEventListener('input', mostrarPosts);
    });
  }

  if (window.location.pathname.includes('post.html')) {
    cargarCSV(() => {
      mostrarPostDetalle();
    });
  }
});

// Logica para Sugerencias
// No funciona tuve que comentarlo me daba errores jeje
/*
const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxDPtcDIEwKD3EoJCYCbcmnL5zKsn_7AxX7yVprJ-d3LiAw3Dqpl7-gWr1jAQmt-e-I/exec';

document.querySelector('#sugerencias form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const textarea = e.target.querySelector('textarea');
  const sugerencia = textarea.value.trim();

  if (!sugerencia) return alert('Por favor escribe algo.');

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sugerencia })
    });

    const result = await res.json();
    if (result.status === 'ok') {
      alert('¡Gracias por tu sugerencia!');
      textarea.value = '';
    } else {
      throw new Error(result.message);
    }
  } catch (err) {
    console.error('Error al enviar sugerencia:', err);
    alert('Hubo un error al enviar tu sugerencia.');
  }
});
*/

// Este link lo ocupaba para algo pero no me acuerdo jaja
// https://script.google.com/macros/s/AKfycbyK1Ud75qImKoGo1QZp8EF63n3kVk-4ta-YMLGiEoNxm4q3Sf0rYugK3DSQQIYkhR6Svw/exec

// Logica Visitas contador
// Funcionaba no se por que ya no

const VISIT_API = 'https://script.google.com/macros/s/AKfycbyK1Ud75qImKoGo1QZp8EF63n3kVk-4ta-YMLGiEoNxm4q3Sf0rYugK3DSQQIYkhR6Svw/exec';

let contadorVisitas = null;

async function contarVisitaUnica() {
  if (!localStorage.getItem('yaContado')) {
    try {
      await fetch(VISIT_API, { method: 'POST' });
      localStorage.setItem('yaContado', 'true');
    } catch (err) {
      console.error('Error al contar visita:', err);
    }
  }
}

async function mostrarVisitas(traduccion) {
  try {
    const res = await fetch(VISIT_API);
    contadorVisitas = await res.text();
    actualizarTextoVisitas(traduccion);
  } catch (err) {
    console.error('Error al obtener visitas:', err);
  }
}

function actualizarTextoVisitas(traduccion) {
  if (!contadorVisitas || !traduccion) return;

  const mensaje = traduccion['info_extra_con_visitas'].replace('{count}', contadorVisitas);
  document.getElementById('contador-visitas').innerText = mensaje;
}




