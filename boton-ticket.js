(function () {
  function leerTickets() {
    const claves = ['control_arenera_tickets', 'sandcore_fb_tickets', 'sandcore_tickets'];
    for (const c of claves) {
      try {
        const arr = JSON.parse(localStorage.getItem(c) || '[]');
        if (Array.isArray(arr) && arr.length > 0) return arr;
      } catch (_) {}
    }
    return [];
  }

  function leerDensidad() {
    try {
      const override = parseFloat(String(localStorage.getItem('control_arenera_densidad_override') || '').replace(',', '.'));
      if (Number.isFinite(override) && override > 0) return override;
      const cfg = JSON.parse(localStorage.getItem('control_arenera_cfg') || '{}');
      const d = parseFloat(String(cfg.densidad || '').replace(',', '.'));
      if (Number.isFinite(d) && d > 0) return d;
    } catch (_) {}
    return 1.55;
  }

  function abrirVentanaTicket(tk) {
    if (!tk) {
      alert('No se encontró el detalle de este ticket en el almacenamiento.');
      return;
    }

    const densidad = leerDensidad();
    const nro = tk.ticket_nro || String(tk.seq || tk.id || 1).padStart(5, '0');
    const f = new Date(tk.created_at || Date.now());
    const fecha = `${f.toLocaleDateString('es-AR')} ${f.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`;

    let m3Num = parseFloat(String(tk.cantidad_m3 || 0).replace(',', '.')) || 0;
    let tnNum = parseFloat(String(tk.peso_neto_tn || 0).replace(',', '.')) || 0;

    if (tk.pasa_por_balanza) {
      if (!tnNum && m3Num) tnNum = m3Num * densidad;
      if (!m3Num && tnNum) m3Num = tnNum / densidad;
    } else {
      if (!m3Num && tnNum) m3Num = tnNum / densidad;
      if (!tnNum && m3Num) tnNum = m3Num * densidad;
    }

    const m3 = `${m3Num.toFixed(2)} m³`;
    const tn = `${tnNum.toFixed(2)} Tn`;
    const principal = tk.pasa_por_balanza ? tn : m3;
    const secundario = tk.pasa_por_balanza ? `Vol. Equiv.: ${m3}` : `Peso Est.: ${tn}`;

    const win = window.open('', '_blank', 'width=360,height=620');
    if (!win) {
      alert('Habilitá las ventanas emergentes en Chrome para abrir el ticket.');
      return;
    }

    win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Ticket ${nro}</title>
    <style>
      body{font-family:monospace;width:76mm;margin:0 auto;padding:8px;color:#000;background:#fff;font-size:12px}
      .c{text-align:center}.b{font-weight:700}.eb{font-weight:800}
      .hr{border-bottom:1px dashed #000;margin:8px 0;padding-bottom:8px}
      .r{display:flex;justify-content:space-between;gap:6px;margin:3px 0}
      .box{border:1px solid #000;padding:6px;text-align:center;margin:8px 0}
      .big{font-size:20px;font-weight:800}
      @media print{body{width:76mm;padding:2mm}}
    </style></head><body>
      <div class="c hr">
        <div class="eb" style="font-size:15px">CONTROL ARENERA</div>
        <div style="font-size:10px">COMPROBANTE DE DESPACHO</div>
        <div class="b" style="font-size:13px;margin-top:4px">TICKET ${nro}</div>
      </div>
      <div class="hr">
        <div class="r"><span>FECHA:</span><span class="b">${fecha}</span></div>
        <div class="r"><span>ORIGEN:</span><span class="b">${tk.origen_tipo || ''} - ${tk.origen_numero || ''}</span></div>
        <div class="r"><span>MATERIAL:</span><span class="b">${tk.tipo_arena || '--'}</span></div>
        <div class="r"><span>MODO:</span><span class="b">${tk.pasa_por_balanza ? 'BALANZA' : 'CUBICAJE'}</span></div>
      </div>
      <div class="box">
        <div style="font-size:10px">CARGA AUTORIZADA</div>
        <div class="big">${principal}</div>
        <div style="font-size:11px">${secundario}</div>
      </div>
      <div class="hr">
        <div class="r"><span>DOMINIO:</span><span class="b">${tk.patente_camion || 'S/D'}</span></div>
        <div class="r"><span>CHOFER:</span><span class="b">${tk.chofer_nombre || 'S/D'}</span></div>
        <div class="r"><span>OPERADOR:</span><span class="b">${tk.operador_nombre || 'Operador'}</span></div>
      </div>
      <div class="c" style="font-size:10px">N° ${nro}</div>
      <script>window.onload=function(){setTimeout(function(){window.print();},150);};<\/script>
    </body></html>`);
    win.document.close();
  }

  function buscarTicketPorTarjeta(card) {
    const tickets = leerTickets();
    const texto = (card.innerText || '').trim();
    const matchNro = texto.match(/\b\d{4,6}\b/);
    if (matchNro) {
      const nroBuscado = matchNro[0].padStart(5, '0');
      const encontrado = tickets.find(t => String(t.ticket_nro || '').padStart(5, '0') === nroBuscado);
      if (encontrado) return encontrado;
    }
    return tickets[0] || null;
  }

  function agregarBotonesAlLadoDeWsp() {
    const candidatos = document.querySelectorAll('button, a');
    candidatos.forEach(el => {
      const txt = (el.textContent || '').toLowerCase();
      const href = (el.getAttribute('href') || '').toLowerCase();
      const onclick = (el.getAttribute('onclick') || '').toLowerCase();
      const esWsp =
        txt.includes('wsp') ||
        txt.includes('whatsapp') ||
        href.includes('wa.me') ||
        href.includes('whatsapp') ||
        onclick.includes('whatsapp') ||
        onclick.includes('wsp');

      if (!esWsp) return;
      const contenedor = el.parentElement;
      if (!contenedor || contenedor.querySelector('.btn-ticket-lado-wsp')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ticket-lado-wsp';
      btn.textContent = '🖨️ Ticket';
      btn.style.cssText =
        'background:#f59e0b;color:#090d16;font-weight:800;font-size:11px;padding:6px 10px;border-radius:8px;border:0;cursor:pointer;margin-left:6px;display:inline-flex;align-items:center;gap:4px;';

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const tarjeta =
          el.closest('div[class*="border"], div[class*="bg-"], li, tr') ||
          contenedor.parentElement ||
          contenedor;
        const tk = buscarTicketPorTarjeta(tarjeta);
        abrirVentanaTicket(tk);
      });

      el.insertAdjacentElement('afterend', btn);
    });
  }

  window.addEventListener('DOMContentLoaded', agregarBotonesAlLadoDeWsp);
  setInterval(agregarBotonesAlLadoDeWsp, 1000);
})();
