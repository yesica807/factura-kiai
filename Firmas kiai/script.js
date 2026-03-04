// --- VARIABLES GLOBALES ---
let canvas, ctx, drawing = false;

// --- 1. FUNCIÓN PARA INICIALIZAR EL CANVAS (LA CLAVE) ---
function initCanvas() {
    canvas = document.getElementById('canvasFirma');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Ajustar tamaño real del canvas al tamaño visual
    canvas.width = canvas.offsetWidth;
    canvas.height = 200;
    
    // Configuración del trazo
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';

    // EVENTOS DE MOUSE
    canvas.onmousedown = (e) => {
        drawing = true;
        ctx.beginPath();
        const rect = canvas.getBoundingClientRect();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    };

    canvas.onmousemove = (e) => {
        if (!drawing) return;
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
    };

    window.onmouseup = () => { drawing = false; };

    // EVENTOS TÁCTILES (PARA CELULARES)
    canvas.ontouchstart = (e) => {
        e.preventDefault();
        drawing = true;
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        ctx.beginPath();
        ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    };

    canvas.ontouchmove = (e) => {
        e.preventDefault();
        if (!drawing) return;
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
        ctx.stroke();
    };
}

// --- 2. PESTAÑAS (SUBIR / DIBUJAR) ---
window.switchFirma = function(tipo) {
    document.getElementById('panel-subir').classList.remove('active');
    document.getElementById('panel-dibujar').classList.remove('active');
    document.getElementById('btn-tab-subir').classList.remove('active');
    document.getElementById('btn-tab-dibujar').classList.remove('active');

    document.getElementById('panel-' + tipo).classList.add('active');
    document.getElementById('btn-tab-' + tipo).classList.add('active');

    if (tipo === 'dibujar') {
        // Forzamos la inicialización cada vez que se abre la pestaña
        setTimeout(initCanvas, 50); 
    }
}

// --- 3. GUARDADO MAESTRO (DATOS + FIRMA) ---
const form = document.getElementById('formularioKiai') || document.getElementById('formularioMaestroKiai');
if(form) {
    form.onsubmit = function(e) {
        e.preventDefault();

        // Guardar Datos
        const datos = {
            nombres: document.getElementById('nombres').value,
            primerApellido: document.getElementById('primerApellido').value,
            segundoApellido: document.getElementById('segundoApellido').value,
            celular: document.getElementById('celular').value,
            identificacion: document.getElementById('identificacion').value,
            email: document.getElementById('email').value,
            nit: document.getElementById('nit').value,
            razonSocial: document.getElementById('razonSocial').value
        };
        localStorage.setItem('perfilKiai', JSON.stringify(datos));

        // Guardar Firma si hay dibujo
        if (canvas) {
            const dataURL = canvas.toDataURL();
            const blank = document.createElement('canvas');
            blank.width = canvas.width; blank.height = canvas.height;

            if (dataURL !== blank.toDataURL()) {
                let firmas = JSON.parse(localStorage.getItem('misFirmas')) || [];
                firmas.push({ id: Date.now(), imagen: dataURL, fecha: new Date().toLocaleString() });
                localStorage.setItem('misFirmas', JSON.stringify(firmas));
            }
        }

        alert("¡Todo guardado correctamente! 🚀");
    };
}

// --- 4. NAVEGACIÓN ---
document.getElementById('menu-mis-firmas').onclick = function() {
    const contenedor = document.getElementById('main-content');
    const firmas = JSON.parse(localStorage.getItem('misFirmas')) || [];
    
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    this.classList.add('active');

    let html = `
        <header class="profile-banner-centered">
            <div class="banner-content">
                <h1>Mis Firmas Guardadas</h1>
                <button onclick="window.location.reload()" class="btn-yellow" style="margin-top:15px; padding:8px 20px;">⬅ VOLVER AL PERFIL</button>
            </div>
        </header>
        <div class="grid-row" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(250px, 1fr)); gap:20px; padding:20px;">
    `;
    
    if (firmas.length === 0) {
        html += '<p>No hay firmas guardadas.</p>';
    } else {
        firmas.forEach(f => {
            html += `
                <div class="info-card" style="text-align:center;">
                    <img src="${f.imagen}" style="width:100%; border:1px solid #eee; border-radius:10px;">
                    <button onclick="borrarFirma(${f.id})" class="btn-clear" style="color:red; border-color:red; margin-top:10px;">Eliminar</button>
                </div>`;
        });
    }
    contenedor.innerHTML = html + '</div>';
};

document.getElementById('menu-perfil').onclick = () => window.location.reload();

window.borrarFirma = function(id) {
    let firmas = JSON.parse(localStorage.getItem('misFirmas')) || [];
    localStorage.setItem('misFirmas', JSON.stringify(firmas.filter(f => f.id !== id)));
    document.getElementById('menu-mis-firmas').onclick();
};

// Limpiar lienzo
const btnClear = document.getElementById('clearCanvas');
if(btnClear) {
    btnClear.onclick = () => {
        if(ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
}

// --- 5. INICIO ---
window.onload = () => {
    // Cargar perfil
    const guardado = JSON.parse(localStorage.getItem('perfilKiai'));
    if (guardado) {
        Object.keys(guardado).forEach(id => {
            if(document.getElementById(id)) document.getElementById(id).value = guardado[id];
        });
    }
    initCanvas();
};